import { ImageProvider } from "./types";
import { NvidiaProvider } from "./nvidia";
import { OpenRouterProvider } from "./openrouter";

export * from "./types";

/**
 * Resolves the active ImageProvider from environment configuration.
 * Route handlers should call this instead of instantiating a vendor class directly,
 * so swapping providers is a one-line env change, not a code change.
 */
export function getImageProvider(): ImageProvider {
  const selected = (process.env.IMAGE_PROVIDER ?? "nvidia").toLowerCase();

  if (selected === "nvidia") {
    const key = process.env.NVIDIA_API_KEY;
    if (!key) {
      throw new Error(
        "IMAGE_PROVIDER is set to 'nvidia' but NVIDIA_API_KEY is missing from the environment."
      );
    }
    return new NvidiaProvider(key);
  }

  if (selected === "openrouter") {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) {
      throw new Error(
        "IMAGE_PROVIDER is set to 'openrouter' but OPENROUTER_API_KEY is missing from the environment."
      );
    }
    return new OpenRouterProvider(key);
  }

  throw new Error(`Unknown IMAGE_PROVIDER "${selected}". Use "nvidia" or "openrouter".`);
}
