export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3";

export interface GenerateImageOptions {
  aspectRatio: AspectRatio;
}

export interface GenerateImageResult {
  /** Base64-encoded image data (no data: prefix) */
  base64: string;
  mimeType: string;
  provider: string;
  model: string;
}

export interface ProviderCapabilities {
  /** Aspect ratios this provider/model actually supports */
  supportedAspectRatios: AspectRatio[];
}

/**
 * Every image-generation backend (NVIDIA, OpenRouter, ...) implements this.
 * Route handlers only ever talk to this interface, never to a specific vendor SDK.
 */
export interface ImageProvider {
  readonly name: string;
  readonly model: string;
  readonly capabilities: ProviderCapabilities;
  generateImage(prompt: string, options: GenerateImageOptions): Promise<GenerateImageResult>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "INVALID_PROMPT"
      | "RATE_LIMIT"
      | "PROVIDER_UNAVAILABLE"
      | "TIMEOUT"
      | "UNKNOWN" = "UNKNOWN"
  ) {
    super(message);
    this.name = "ProviderError";
  }
}
