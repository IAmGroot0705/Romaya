import {
  AspectRatio,
  GenerateImageOptions,
  GenerateImageResult,
  ImageProvider,
  ProviderError,
} from "./types";

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

// OpenRouter's image-generation models are chat-completion based and do not
// take explicit width/height — they infer framing from the prompt. We encode
// the aspect ratio into the instruction instead.
const ASPECT_RATIO_HINT: Record<AspectRatio, string> = {
  "1:1": "square 1:1 aspect ratio",
  "16:9": "widescreen 16:9 aspect ratio",
  "9:16": "vertical 9:16 aspect ratio",
  "4:3": "standard 4:3 aspect ratio",
};

export class OpenRouterProvider implements ImageProvider {
  readonly name = "openrouter";
  readonly model = "google/gemini-2.5-flash-image-preview";
  readonly capabilities = {
    supportedAspectRatios: ["1:1", "16:9", "9:16", "4:3"] as AspectRatio[],
  };

  constructor(private readonly apiKey: string) {}

  async generateImage(
    prompt: string,
    options: GenerateImageOptions
  ): Promise<GenerateImageResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55_000);

    let response: Response;
    try {
      response = await fetch(OPENROUTER_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: "user",
              content: `Generate an image, ${ASPECT_RATIO_HINT[options.aspectRatio]}: ${prompt}`,
            },
          ],
          modalities: ["image", "text"],
        }),
        signal: controller.signal,
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new ProviderError("Image generation timed out. Please try again.", "TIMEOUT");
      }
      throw new ProviderError("Could not reach the image provider.", "PROVIDER_UNAVAILABLE");
    } finally {
      clearTimeout(timeout);
    }

    if (response.status === 429) {
      throw new ProviderError("The image provider is rate-limited right now.", "RATE_LIMIT");
    }

    if (!response.ok) {
      throw new ProviderError(
        "Image generation temporarily unavailable.",
        "PROVIDER_UNAVAILABLE"
      );
    }

    const data = (await response.json()) as {
      choices?: { message?: { images?: { image_url?: { url?: string } }[] } }[];
    };

    const dataUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!dataUrl || !dataUrl.includes(",")) {
      throw new ProviderError("Provider returned an empty result.", "UNKNOWN");
    }

    const [meta, base64] = dataUrl.split(",");
    const mimeType = /data:(.*);base64/.exec(meta)?.[1] ?? "image/png";

    return {
      base64,
      mimeType,
      provider: this.name,
      model: this.model,
    };
  }
}
