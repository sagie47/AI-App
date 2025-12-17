import {
  AgentDraft,
  AssistantDTO,
  DEFAULT_AGENT_DRAFT,
  DEFAULT_FALLBACK_CANT_HELP,
  DEFAULT_FALLBACK_DIDNT_UNDERSTAND,
  DEFAULT_VOICE_STATE,
  OPENAI_DEFAULT_VOICES,
  VOICE_GENDER_PRESETS,
  VoiceGender,
  VoiceOption,
} from "@/types/agent";
import {
  DEFAULT_SYSTEM_PROMPT,
  buildMessagesWithSystem,
  extractSystemPrompt,
} from "@/lib/prompts";

export const normalizeProviderValue = (value: unknown): string => {
  if (value === undefined || value === null) {
    return "vapi";
  }
  const normalized = String(value).trim().toLowerCase();
  if (!normalized) {
    return "vapi";
  }
  if (normalized === "11labs") {
    return "elevenlabs";
  }
  if (["azure", "azuretts", "azure-tts", "microsoft"].includes(normalized)) {
    return "azure";
  }
  return normalized;
};

export const normalizeVoiceGender = (value: unknown): VoiceGender => {
  if (typeof value !== "string") {
    return "neutral";
  }
  const normalized = value.trim().toLowerCase();
  if (
    normalized.startsWith("female") ||
    normalized === "woman" ||
    normalized === "women"
  ) {
    return "female";
  }
  if (
    normalized.startsWith("male") ||
    normalized === "man" ||
    normalized === "men"
  ) {
    return "male";
  }
  if (
    ["neutral", "nonbinary", "non-binary", "androgynous", "unisex"].includes(
      normalized,
    )
  ) {
    return "neutral";
  }
  return "neutral";
};

export const inferVoiceGender = (provider: string, voiceId: string): VoiceGender => {
  const normalizedProvider = normalizeProviderValue(provider);
  const normalizedVoiceId = voiceId.trim().toLowerCase();
  if (!normalizedVoiceId) {
    return "neutral";
  }
  if (normalizedProvider === "openai") {
    if (normalizedVoiceId.includes("nova")) {
      return "female";
    }
    if (normalizedVoiceId.includes("echo")) {
      return "male";
    }
  }
  if (normalizedProvider === "elevenlabs") {
    if (["rachel", "bella", "olivia", "female"].some((token) =>
      normalizedVoiceId.includes(token),
    )) {
      return "female";
    }
    if (["josh", "adam", "male", "arnold"].some((token) =>
      normalizedVoiceId.includes(token),
    )) {
      return "male";
    }
  }
  return "neutral";
};

export const mergeWithDefaultVoices = (
  voices: VoiceOption[],
): VoiceOption[] => {
  const seen = new Set<string>();
  const merged = [...voices];
  merged.forEach((voice) => {
    const key = `${voice.provider.trim().toLowerCase()}:${voice.voiceId
      .trim()
      .toLowerCase()}`;
    seen.add(key);
  });
  OPENAI_DEFAULT_VOICES.forEach((voice) => {
    const key = `${voice.provider.trim().toLowerCase()}:${voice.voiceId
      .trim()
      .toLowerCase()}`;
    if (!seen.has(key)) {
      merged.unshift(voice);
      seen.add(key);
    }
  });
  return merged;
};

export const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export const formatVoiceDescriptor = (voice: VoiceOption): string => {
  const parts: string[] = [];
  if (voice.gender && voice.gender !== "neutral") {
    parts.push(capitalize(voice.gender));
  }
  if (voice.accent) {
    parts.push(voice.accent);
  }
  return parts.length ? parts.join(" - ") : "Standard tone";
};

export const assistantDtoToDraft = (dto: AssistantDTO): AgentDraft => {
  const provider = normalizeProviderValue(
    dto.voice?.provider ?? (dto.voiceId ? "11labs" : "vapi"),
  );
  const voiceId = dto.voice?.voiceId ?? dto.voiceId ?? "";
  const behavior = dto.behavior ?? {};
  const fallbackResponses = {
    didntUnderstand:
      behavior.fallbackResponses?.didntUnderstand ??
      DEFAULT_FALLBACK_DIDNT_UNDERSTAND,
    cantHelp:
      behavior.fallbackResponses?.cantHelp ?? DEFAULT_FALLBACK_CANT_HELP,
  };
  const knowledgeBaseId =
    (typeof dto.llm?.knowledgeBaseId === "string" && dto.llm.knowledgeBaseId.trim()) ||
    (typeof dto.model?.knowledgeBaseId === "string" &&
      dto.model.knowledgeBaseId.trim()) ||
    "";
  const voiceGender = voiceId
    ? dto.voice?.gender
      ? normalizeVoiceGender(dto.voice.gender)
      : inferVoiceGender(provider, voiceId)
    : DEFAULT_VOICE_STATE.gender;

  return {
    id: dto.id ?? "",
    name: dto.name ?? "",
    systemPrompt: extractSystemPrompt(dto) ?? DEFAULT_SYSTEM_PROMPT,
    llm: {
      provider: dto.llm?.provider ?? dto.model?.provider ?? "openai",
      model: dto.llm?.model ?? dto.model?.model ?? "gpt-4o-mini",
      knowledgeBaseId,
    },
    voice: {
      provider,
      voiceId,
      gender: voiceGender,
    },
    behavior: {
      firstMessage:
        dto.script ?? behavior.firstMessage ?? dto.firstMessage ?? "",
      bargeIn: behavior.bargeIn ?? true,
      maxSilenceMs: behavior.maxSilenceMs ?? 1200,
      confirmationPrompts: behavior.confirmationPrompts ?? true,
      humanHandoffDetection: behavior.humanHandoffDetection ?? false,
      transferNumber: behavior.transferNumber ?? "",
      responseSpeed: behavior.responseSpeed ?? 1,
      fallbackResponses,
    },
  } satisfies AgentDraft;
};

export const createEmptyDraft = (): AgentDraft => ({
  ...DEFAULT_AGENT_DRAFT,
  systemPrompt: DEFAULT_SYSTEM_PROMPT,
  llm: { ...DEFAULT_AGENT_DRAFT.llm },
  voice: { ...DEFAULT_AGENT_DRAFT.voice },
  behavior: {
    ...DEFAULT_AGENT_DRAFT.behavior,
    fallbackResponses: {
      ...DEFAULT_AGENT_DRAFT.behavior.fallbackResponses,
    },
  },
});

export const draftToCreatePayload = (draft: AgentDraft) => {
  const messages = buildMessagesWithSystem(undefined, draft.systemPrompt);
  const knowledgeBaseId = draft.llm.knowledgeBaseId.trim();
  const modelPayload: Record<string, any> = {
    provider: draft.llm.provider || "openai",
    model: draft.llm.model || "gpt-4o-mini",
    messages,
  };
  if (knowledgeBaseId) {
    modelPayload.knowledgeBaseId = knowledgeBaseId;
  }
  const payload: Record<string, any> = {
    name: draft.name,
    firstMessage: draft.behavior.firstMessage,
    model: modelPayload,
    behavior: {
      bargeIn: draft.behavior.bargeIn,
      confirmationPrompts: draft.behavior.confirmationPrompts,
      humanHandoffDetection: draft.behavior.humanHandoffDetection,
      transferNumber: draft.behavior.humanHandoffDetection
        ? draft.behavior.transferNumber
        : "",
      responseSpeed: draft.behavior.responseSpeed,
      fallbackResponses: draft.behavior.fallbackResponses,
    },
  };
  if (draft.voice.voiceId) {
    payload.voice = {
      provider: draft.voice.provider,
      voiceId: draft.voice.voiceId,
    };
  }
  return payload;
};

export const draftToUpdatePayload = (
  draft: AgentDraft,
  options: { existingMessages?: { role: string; content: string }[] } = {},
) => {
  const knowledgeBaseId = draft.llm.knowledgeBaseId.trim();
  const modelPayload: Record<string, any> = {
    provider: draft.llm.provider || "openai",
    model: draft.llm.model || "gpt-4o-mini",
    messages: buildMessagesWithSystem(options.existingMessages, draft.systemPrompt),
  };
  if (knowledgeBaseId) {
    modelPayload.knowledgeBaseId = knowledgeBaseId;
  }
  return {
    id: draft.id,
    name: draft.name,
    script: draft.behavior.firstMessage,
    behavior: {
      firstMessage: draft.behavior.firstMessage,
      bargeIn: draft.behavior.bargeIn,
      maxSilenceMs: draft.behavior.maxSilenceMs,
      confirmationPrompts: draft.behavior.confirmationPrompts,
      humanHandoffDetection: draft.behavior.humanHandoffDetection,
      transferNumber: draft.behavior.humanHandoffDetection
        ? draft.behavior.transferNumber
        : "",
      responseSpeed: draft.behavior.responseSpeed,
      fallbackResponses: draft.behavior.fallbackResponses,
    },
    voice: {
      provider: draft.voice.provider,
      voiceId: draft.voice.voiceId,
    },
    model: modelPayload,
    llm: {
      provider: draft.llm.provider,
      model: draft.llm.model,
      knowledgeBaseId: knowledgeBaseId || undefined,
    },
  };
};

export const ensureFallbacks = (draft: AgentDraft): AgentDraft => ({
  ...draft,
  behavior: {
    ...draft.behavior,
    fallbackResponses: {
      didntUnderstand:
        draft.behavior.fallbackResponses.didntUnderstand ||
        DEFAULT_FALLBACK_DIDNT_UNDERSTAND,
      cantHelp:
        draft.behavior.fallbackResponses.cantHelp ||
        DEFAULT_FALLBACK_CANT_HELP,
    },
  },
});
