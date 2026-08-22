import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getImageProvider, ProviderError } from "@/lib/providers";
import { validatePrompt, validateAspectRatio } from "@/lib/validation";
import { apiError, apiSuccess } from "@/lib/api-response";
import { isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  // 1. Authenticate — identity comes ONLY from the verified session, never from the body.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError("Please sign in to generate images.", 401);
  }

  if (isRateLimited(user.id)) {
    return apiError("You're generating a bit fast — please wait a moment and try again.", 429);
  }

  // 2. Validate input.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const { prompt, aspectRatio } = (body as Record<string, unknown>) ?? {};

  const promptResult = validatePrompt(prompt);
  if (!promptResult.valid) {
    return apiError(promptResult.error, 400);
  }

  const ratioResult = validateAspectRatio(aspectRatio ?? "1:1");
  if (!ratioResult.valid) {
    return apiError(ratioResult.error, 400);
  }

  // 3. Resolve provider and check it supports the requested aspect ratio.
  let provider;
  try {
    provider = getImageProvider();
  } catch (err) {
    console.error("Provider configuration error:", err);
    return apiError("Image generation is not configured yet.", 503);
  }

  if (!provider.capabilities.supportedAspectRatios.includes(ratioResult.value)) {
    return apiError("This aspect ratio isn't supported by the current provider.", 400);
  }

  // 4. Generate.
  let result;
  try {
    result = await provider.generateImage(promptResult.value, { aspectRatio: ratioResult.value });
  } catch (err) {
    if (err instanceof ProviderError) {
      const status = err.code === "RATE_LIMIT" ? 429 : err.code === "TIMEOUT" ? 504 : 502;
      return apiError(err.message, status);
    }
    console.error("Unexpected provider error:", err);
    return apiError("Image generation temporarily unavailable.", 502);
  }

  // 5. Upload to Supabase Storage so the image has a durable URL.
  const extension = result.mimeType.includes("png") ? "png" : "jpg";
  const path = `${user.id}/${Date.now()}.${extension}`;
  const bytes = Buffer.from(result.base64, "base64");

  const { error: uploadError } = await supabase.storage
    .from("generations")
    .upload(path, bytes, { contentType: result.mimeType, upsert: false });

  let imageUrl: string;

  if (uploadError) {
    // Storage is best-effort for the MVP — fall back to a transient data URL
    // rather than failing the whole generation.
    console.error("Storage upload failed:", uploadError.message);
    imageUrl = `data:${result.mimeType};base64,${result.base64}`;
  } else {
    const { data: publicUrl } = supabase.storage.from("generations").getPublicUrl(path);
    imageUrl = publicUrl.publicUrl;
  }

  // 6. Save history row (RLS ensures user_id can only ever be this user's own rows).
  const { data: record, error: dbError } = await supabase
    .from("generations")
    .insert({
      user_id: user.id,
      prompt: promptResult.value,
      image_url: imageUrl,
      provider: result.provider,
      model: result.model,
      aspect_ratio: ratioResult.value,
    })
    .select()
    .single();

  if (dbError) {
    console.error("Failed to save generation record:", dbError.message);
    // The image itself succeeded — still return it, just without a saved history row.
    return apiSuccess({
      image: { imageUrl, prompt: promptResult.value, provider: result.provider },
      warning: "Image generated but couldn't be saved to your history.",
    });
  }

  return apiSuccess({ image: record });
}
