export const PROMPT_MIN_LENGTH = 3;
export const PROMPT_MAX_LENGTH = 800;

export const VALID_ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3"] as const;

export function validatePrompt(prompt: unknown): { valid: true; value: string } | { valid: false; error: string } {
  if (typeof prompt !== "string") {
    return { valid: false, error: "Prompt must be text." };
  }
  const trimmed = prompt.trim();
  if (trimmed.length < PROMPT_MIN_LENGTH) {
    return { valid: false, error: "Describe your image in a bit more detail." };
  }
  if (trimmed.length > PROMPT_MAX_LENGTH) {
    return { valid: false, error: `Prompts must be under ${PROMPT_MAX_LENGTH} characters.` };
  }
  return { valid: true, value: trimmed };
}

export function validateAspectRatio(
  ratio: unknown
): { valid: true; value: (typeof VALID_ASPECT_RATIOS)[number] } | { valid: false; error: string } {
  if (typeof ratio === "string" && (VALID_ASPECT_RATIOS as readonly string[]).includes(ratio)) {
    return { valid: true, value: ratio as (typeof VALID_ASPECT_RATIOS)[number] };
  }
  return { valid: false, error: "Unsupported aspect ratio." };
}
