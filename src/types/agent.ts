export type VoiceGender = "female" | "male" | "neutral";

export interface VoiceState {
  provider: string;
  voiceId: string;
  gender: VoiceGender;
}

export interface AgentBehavior {
  firstMessage: string;
  bargeIn: boolean;
  maxSilenceMs: number;
  confirmationPrompts: boolean;
  humanHandoffDetection: boolean;
  transferNumber: string;
  responseSpeed: number;
  fallbackResponses: {
    didntUnderstand: string;
    cantHelp: string;
  };
}

export interface AgentDraft {
  id?: string;
  name: string;
  systemPrompt: string;
  llm: {
    provider: string;
    model: string;
    knowledgeBaseId: string;
  };
  voice: VoiceState;
  behavior: AgentBehavior;
}

export interface AssistantDTO {
  id?: string;
  name: string;
  script?: string;
  firstMessage?: string;
  voiceId?: string;
  voice?: {
    provider?: string;
    voiceId?: string;
    gender?: string;
  };
  llm?: {
    provider: string;
    model: string;
    knowledgeBaseId?: string;
  };
  model?: {
    provider?: string;
    model?: string;
    knowledgeBaseId?: string;
    messages?: { role: string; content: string }[];
  };
  behavior?: {
    firstMessage?: string;
    bargeIn?: boolean;
    maxSilenceMs?: number;
    confirmationPrompts?: boolean;
    humanHandoffDetection?: boolean;
    transferNumber?: string;
    responseSpeed?: number;
    fallbackResponses?: {
      didntUnderstand?: string;
      cantHelp?: string;
    };
  };
}

export interface VoiceOption {
  id: string;
  voiceId: string;
  provider: string;
  gender: VoiceGender;
  accent: string | null;
}

export const DEFAULT_FALLBACK_DIDNT_UNDERSTAND =
  "I'm sorry, I didn't catch that. Could you say that another way?";

export const DEFAULT_FALLBACK_CANT_HELP =
  "I'm not able to help with that right now. Let me connect you with a teammate.";

export const VOICE_GENDER_PRESETS: Record<"female" | "male", {
  provider: string;
  voiceId: string;
}> = {
  female: { provider: "openai", voiceId: "nova" },
  male: { provider: "openai", voiceId: "echo" },
};

export const DEFAULT_VOICE_GENDER: VoiceGender = "female";

export const DEFAULT_VOICE_STATE: VoiceState = {
  provider: VOICE_GENDER_PRESETS.female.provider,
  voiceId: VOICE_GENDER_PRESETS.female.voiceId,
  gender: DEFAULT_VOICE_GENDER,
};

export const DEFAULT_AGENT_BEHAVIOR: AgentBehavior = {
  firstMessage: "",
  bargeIn: true,
  maxSilenceMs: 1200,
  confirmationPrompts: true,
  humanHandoffDetection: false,
  transferNumber: "",
  responseSpeed: 1,
  fallbackResponses: {
    didntUnderstand: DEFAULT_FALLBACK_DIDNT_UNDERSTAND,
    cantHelp: DEFAULT_FALLBACK_CANT_HELP,
  },
};

export const DEFAULT_AGENT_DRAFT: AgentDraft = {
  id: "",
  name: "",
  systemPrompt: "",
  llm: { provider: "openai", model: "gpt-4o-mini", knowledgeBaseId: "" },
  voice: { ...DEFAULT_VOICE_STATE },
  behavior: { ...DEFAULT_AGENT_BEHAVIOR },
};

export const OPENAI_DEFAULT_VOICES: VoiceOption[] = [
  {
    id: "OpenAI Nova",
    voiceId: "nova",
    provider: "openai",
    gender: "female",
    accent: null,
  },
  {
    id: "OpenAI Echo",
    voiceId: "echo",
    provider: "openai",
    gender: "male",
    accent: null,
  },
];

export const LLM_PROVIDERS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
];

export const LLM_MODELS = [
  { value: "gpt-4o-mini", label: "GPT-4o Mini" },
  { value: "gpt-4o", label: "GPT-4o" },
  { value: "claude-3-haiku", label: "Claude 3 Haiku" },
];

export const VOICE_PROVIDERS = [
  { value: "vapi", label: "Vapi" },
  { value: "elevenlabs", label: "ElevenLabs" },
  { value: "openai", label: "OpenAI" },
  { value: "azure", label: "Azure" },
];

export const cloneAgentDraft = (draft: AgentDraft): AgentDraft => ({
  ...draft,
  llm: { ...draft.llm },
  voice: { ...draft.voice },
  behavior: {
    ...draft.behavior,
    fallbackResponses: { ...draft.behavior.fallbackResponses },
  },
});
