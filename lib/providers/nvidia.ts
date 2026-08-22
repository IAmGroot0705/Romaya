import {
  AspectRatio,
  GenerateImageOptions,
  GenerateImageResult,
  ImageProvider,
  ProviderError,
} from "./types";

// NVIDIA NIM hosted inference endpoint for FLUX.1-dev (build.nvidia.com)
const NVIDIA_ENDPOINT =
  "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev";

// FLUX.1-dev on NVIDIA NIM only accepts specific width/height pairs (multiples of 64).
const ASPECT_RATIO_DIMENSIONS: Record<AspectRatio, { width: number; height: number }> = {
  "1:1": { width: 1024, height: 1024 },
  "16:9": { width: 1280, height: 720 },
  "9:16": { width: 720, height: 1280 },
  "4:3": { width: 1024, height: 768 },
};

export class NvidiaProvider implements ImageProvider {
  readonly name = "nvidia";
  readonly model = "black-forest-labs/flux.1-dev";
  readonly capabilities = {
    supportedAspectRatios: ["1:1", "16:9", "9:16", "4:3"] as AspectRatio[],
  };

  constructor(private readonly apiKey: string) {}

  async generateImage(
    prompt: string,
    options: GenerateImageOptions
  ): Promise<GenerateImageResult> {
    const dims = ASPECT_RATIO_DIMENSIONS[options.aspectRatio];

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55_000);

    let response: Response;
    try {
      response = await fetch(NVIDIA_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          mode: "base",
          cfg_scale: 3.5,
          width: dims.width,
          height: dims.height,
          seed: 0,
          steps: 30,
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
      // Never leak raw provider error bodies to the client.
      throw new ProviderError(
        "Image generation temporarily unavailable.",
        "PROVIDER_UNAVAILABLE"
      );
    }

    const data = (await response.json()) as { image?: string; artifacts?: { base64: string }[] };

    const base64 = data.image ?? data.artifacts?.[0]?.base64;

    if (!base64) {
      throw new ProviderError("Provider returned an empty result.", "UNKNOWN");
    }

    return {
      base64,
      mimeType: "image/jpeg",
      provider: this.name,
      model: this.model,
    };
  }
}
