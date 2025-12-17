import { Router } from "express";
import type { Response } from "express";
import { Readable } from "node:stream";
import fetch from "node-fetch";
import { vapi } from "../vapi.js";
import { requireAuth, syncUser } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, syncUser);

const DEFAULT_PREVIEW_TEXT = "Hi! This is a voice preview.";
const DEFAULT_TTS_BASE = "https://api.elevenlabs.io/v1";

type NormalizedVoice = {
  id: string;
  voiceId: string;
  provider: string;
  name?: string;
  gender?: string | null;
  accent?: string | null;
  language?: string | null;
  tags?: string[];
};

type ElevenLabsVoiceSettings = {
  stability: number;
  similarity_boost: number;
  style?: number;
  use_speaker_boost?: boolean;
};

const trimTrailingSlashes = (value: string) => {
  let trimmed = value;
  while (trimmed.endsWith("/")) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed;
};

const getAppBase = () =>
  trimTrailingSlashes(process.env.APP_URL || `http://localhost:${process.env.PORT || 8787}`);

const FALLBACK_VOICES: NormalizedVoice[] = [
  { id: "Elliot", voiceId: "Elliot", provider: "vapi", name: "Elliot", gender: "Male", accent: "American" },
  { id: "Kylie", voiceId: "Kylie", provider: "vapi", name: "Kylie", gender: "Female", accent: "American" },
  { id: "Rohan", voiceId: "Rohan", provider: "vapi", name: "Rohan", gender: "Male", accent: "Indian" },
  { id: "Lily", voiceId: "Lily", provider: "vapi", name: "Lily", gender: "Female", accent: "British" },
  { id: "Savannah", voiceId: "Savannah", provider: "vapi", name: "Savannah", gender: "Female", accent: "American" },
  { id: "Hana", voiceId: "Hana", provider: "vapi", name: "Hana", gender: "Female", accent: "Japanese" },
  { id: "Neha", voiceId: "Neha", provider: "vapi", name: "Neha", gender: "Female", accent: "Indian" },
  { id: "Cole", voiceId: "Cole", provider: "vapi", name: "Cole", gender: "Male", accent: "American" },
  { id: "Harry", voiceId: "Harry", provider: "vapi", name: "Harry", gender: "Male", accent: "British" },
  { id: "Paige", voiceId: "Paige", provider: "vapi", name: "Paige", gender: "Female", accent: "American" },
  { id: "Spencer", voiceId: "Spencer", provider: "vapi", name: "Spencer", gender: "Male", accent: "American" },
];

const coerceList = (payload: any): any[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && typeof payload === "object") {
    if (Array.isArray((payload as any).voices)) {
      return (payload as any).voices;
    }
    if (Array.isArray((payload as any).items)) {
      return (payload as any).items;
    }
    if (Array.isArray((payload as any).data)) {
      return (payload as any).data;
    }
    if (Array.isArray((payload as any).results)) {
      return (payload as any).results;
    }
  }
  return [];
};

const toRequiredString = (value: unknown): string => {
  if (typeof value === "string") {
    return value.trim();
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
};

const toOptionalString = (value: unknown): string | null => {
  const result = toRequiredString(value);
  return result ? result : null;
};

const toNormalizedVoice = (voice: any): NormalizedVoice | null => {
  if (!voice || typeof voice !== "object") {
    return null;
  }

  const baseId = toRequiredString(voice.id ?? voice.voiceId ?? voice.name);
  if (!baseId) {
    return null;
  }

  const voiceId = toRequiredString(voice.voiceId ?? voice.id ?? voice.name ?? baseId) || baseId;
  const provider =
    toRequiredString(voice.provider ?? voice.voice?.provider ?? voice.vendor ?? "vapi").toLowerCase() || "vapi";
  const name = toOptionalString(voice.name ?? voice.displayName ?? voice.label) ?? baseId;
  const gender = toOptionalString(voice.gender ?? voice.meta?.gender ?? voice.voice?.gender);
  const accent = toOptionalString(voice.accent ?? voice.meta?.accent ?? voice.voice?.accent);
  const language = toOptionalString(voice.language ?? voice.locale ?? voice.meta?.language);

  const tagsSource = Array.isArray(voice.tags)
    ? voice.tags
    : Array.isArray(voice.labels)
    ? voice.labels
    : null;

  const tags = tagsSource
    ? tagsSource
        .map((tag: unknown) => toOptionalString(tag))
        .filter((tag): tag is string => Boolean(tag))
    : undefined;

  return {
    id: baseId,
    voiceId,
    provider,
    name,
    gender: gender ?? null,
    accent: accent ?? null,
    language: language ?? null,
    ...(tags ? { tags } : {}),
  };
};

const normalizeVoiceList = (payload: any): NormalizedVoice[] =>
  coerceList(payload)
    .map(toNormalizedVoice)
    .filter((voice): voice is NormalizedVoice => Boolean(voice));

const resolvePreviewText = (input: unknown): string => {
  if (Array.isArray(input)) {
    const combined = input
      .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
      .filter(Boolean)
      .join(" ")
      .trim();
    return combined || DEFAULT_PREVIEW_TEXT;
  }
  if (typeof input === "string") {
    const trimmed = input.trim();
    return trimmed || DEFAULT_PREVIEW_TEXT;
  }
  if (typeof input === "number" || typeof input === "boolean") {
    const value = String(input).trim();
    return value || DEFAULT_PREVIEW_TEXT;
  }
  return DEFAULT_PREVIEW_TEXT;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const DEFAULT_VOICE_SETTINGS: ElevenLabsVoiceSettings = {
  stability: 0.3,
  similarity_boost: 0.85,
};

const normalizeVoiceSettings = (settings: unknown): ElevenLabsVoiceSettings => {
  const normalized: ElevenLabsVoiceSettings = { ...DEFAULT_VOICE_SETTINGS };

  if (!settings || typeof settings !== "object") {
    return normalized;
  }

  const payload = settings as Record<string, unknown>;

  if (typeof payload.stability === "number" && Number.isFinite(payload.stability)) {
    normalized.stability = clamp(payload.stability, 0, 1);
  }

  const similarity =
    typeof payload.similarity_boost === "number"
      ? payload.similarity_boost
      : typeof payload.similarityBoost === "number"
      ? payload.similarityBoost
      : undefined;

  if (typeof similarity === "number" && Number.isFinite(similarity)) {
    normalized.similarity_boost = clamp(similarity, 0, 1);
  }

  if (typeof payload.style === "number" && Number.isFinite(payload.style)) {
    normalized.style = clamp(payload.style, 0, 1);
  }

  const speakerBoost =
    typeof payload.use_speaker_boost === "boolean"
      ? payload.use_speaker_boost
      : typeof payload.useSpeakerBoost === "boolean"
      ? payload.useSpeakerBoost
      : undefined;

  if (typeof speakerBoost === "boolean") {
    normalized.use_speaker_boost = speakerBoost;
  }

  return normalized;
};

const streamElevenLabsPreview = async (
  res: Response,
  options: { voiceId: string; text: string; voiceSettings?: unknown }
) => {
  const apiKey = process.env.ELEVENLABS_API_KEY || process.env.TTS_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Text-to-speech API key not configured" });
    return;
  }

  const ttsBase = trimTrailingSlashes(process.env.TTS_API_BASE_URL || DEFAULT_TTS_BASE);
  const previewUrl = new URL(`/text-to-speech/${options.voiceId}`, `${ttsBase}/`);

  const appBase = getAppBase();
  if (previewUrl.href.startsWith(`${appBase}/api/voices`)) {
    res.status(400).json({ error: "TTS_API_BASE_URL must point to an external TTS provider" });
    return;
  }

  const payload = {
    text: options.text,
    model_id: process.env.ELEVENLABS_MODEL_ID || "eleven_monolingual_v1",
    voice_settings: normalizeVoiceSettings(options.voiceSettings),
  };

  try {
    const response = await fetch(previewUrl.href, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      res.status(response.status).json({ error: errorBody || response.statusText });
      return;
    }

    res.setHeader("Content-Type", response.headers.get("content-type") || "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");

    if (response.body) {
      const stream = Readable.fromWeb(response.body as any);
      stream.on("error", (err) => {
        console.error("/voices preview stream error", err);
        if (!res.headersSent) {
          res.status(502).json({ error: "Failed to stream voice preview" });
        } else {
          res.destroy(err);
        }
      });
      stream.pipe(res);
    } else {
      const buffer = Buffer.from(await response.arrayBuffer());
      res.send(buffer);
    }
  } catch (error: any) {
    console.error("/voices preview error", error);
    res.status(502).json({ error: error?.message || "Failed to fetch voice preview" });
  }
};

/** Optional: mine voices from existing assistants so your picker has *something* even without provider fetch */
async function voicesFromAssistants(): Promise<NormalizedVoice[]> {
  try {
    const assistants: any[] = await vapi("/assistant", { method: "GET" });
    const seen = new Set<string>();
    const out: NormalizedVoice[] = [];
    for (const a of Array.isArray(assistants) ? assistants : []) {
      const v = a?.voice;
      if (v?.provider && v?.voiceId) {
        const key = `${v.provider}:${v.voiceId}`;
        if (!seen.has(key)) {
          seen.add(key);
          out.push({ id: key, provider: v.provider, voiceId: v.voiceId, name: key });
        }
      }
    }
    return out;
  } catch {
    return [];
  }
}

router.get("/", async (req, res) => {
  const provider = String(req.query.provider || "elevenlabs");

  // 1) Try provider API (recommended)
  if (provider === "elevenlabs" && process.env.ELEVENLABS_API_KEY) {
    try {
      const r = await fetch("https://api.elevenlabs.io/v1/voices", {
        headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY! },
      });
      if (r.ok) {
        const { voices } = await r.json();
        const list: NormalizedVoice[] = (voices ?? []).map((v: any) => ({
          id: v.voice_id,
          provider: "elevenlabs",
          voiceId: v.voice_id,
          name: v.name,
        }));
        res.setHeader("X-Voices-Source", "provider");
        return res.json(list.length ? list : FALLBACK_VOICES);
      }
    } catch (e) {
      console.error("voices:list provider error", (e as Error).message);
    }
  }

  // 2) Try mining current assistants (no external keys needed)
  const mined = await voicesFromAssistants();
  if (mined.length) {
    res.setHeader("X-Voices-Source", "assistants");
    return res.json(mined);
  }

  // 3) Fallback list
  res.setHeader("X-Voices-Source", "fallback");
  return res.json(FALLBACK_VOICES);
});

router.post("/preview", async (req, res) => {
  const body = req.body ?? {};
  const voiceId = toRequiredString(body.voiceId);
  if (!voiceId) {
    return res.status(400).json({ error: "voiceId required" });
  }

  const providerRaw = (toOptionalString(body.provider) ?? "elevenlabs").toLowerCase();
  const provider = providerRaw === "11labs" ? "elevenlabs" : providerRaw;

  if (provider !== "elevenlabs") {
    return res.status(400).json({ error: `Voice provider "${provider}" not supported for previews` });
  }

  const text = resolvePreviewText(body.text);

  return streamElevenLabsPreview(res, {
    voiceId,
    text,
    voiceSettings: body.voiceSettings ?? body.voice_settings,
  });
});

router.get("/:voiceId/preview", async (req, res) => {
  const { voiceId } = req.params;
  if (!voiceId) {
    return res.status(400).json({ error: "voiceId required" });
  }

  const providerParam = (toOptionalString(req.query.provider) ?? "elevenlabs").toLowerCase();
  const provider = providerParam === "11labs" ? "elevenlabs" : providerParam;

  if (provider !== "elevenlabs") {
    return res.status(400).json({ error: `Voice provider "${provider}" not supported for previews` });
  }

  const text = resolvePreviewText(req.query.text);

  return streamElevenLabsPreview(res, {
    voiceId,
    text,
    voiceSettings: undefined,
  });
});

export default router;
