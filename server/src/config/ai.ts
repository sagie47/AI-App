export const DEFAULT_LLM = { provider: "openai", model: "gpt-4o-mini" } as const;

// Only set a default voice if you *actually* have that provider working.
// Otherwise leave it undefined and don’t send it.
export const DEFAULT_VOICE = { provider: "openai", voiceId: "nova" } as const;