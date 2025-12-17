import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { getVapiClient } from "../vapi.js";
import { requireAuth, syncUser } from "../middleware/auth.js";
import { db } from "../config/database.js";
import { agentsTable } from "../db/schema.js";

const router = Router();

router.use(requireAuth as any, syncUser);

const DAY_MS = 864e5;
// Remove global cache as it's not multi-tenant safe without user context
// const assistantCache: { value: string | null; expiresAt: number } = { value: null, expiresAt: 0 };

const isoDateOnly = (value: string, fallback: string) => {
  const trimmed = value?.trim();
  return trimmed && /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : fallback;
};

const startOfDayIso = (date: string) => new Date(`${date}T00:00:00.000Z`).toISOString();
const endOfDayIso = (date: string) => new Date(`${date}T23:59:59.999Z`).toISOString();

const resolveAssistantId = async (userId: string | undefined, explicit?: string | null) => {
  if (!userId) return null;

  if (explicit?.trim()) {
    // Verify ownership
    const [agent] = await db
      .select()
      .from(agentsTable)
      .where(and(eq(agentsTable.vapiAssistantId, explicit.trim()), eq(agentsTable.userId, userId)))
      .limit(1);
    
    if (agent) return agent.vapiAssistantId;
    throw new Error("Assistant not found or access denied");
  }

  // Fallback: Find first agent owned by user
  const [agent] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.userId, userId))
    .limit(1);

  return agent?.vapiAssistantId || null;
};

type AnalyticsRow = { assistantId?: string; callCount?: number; countid?: number; minutesUsed?: number; summminutesUsed?: number; durationSeconds?: number; duration?: number; sumduration?: number; history?: { timestamp?: string; value?: number }[] };
type AnalyticsQueryResult = { name?: string; result?: AnalyticsRow[] };

type ChatPart = string | { type?: string; text?: string } | Record<string, unknown>;
type ChatMessage = {
  role?: string;
  message?: string;
  content?: ChatPart | ChatPart[];
  createdAt?: string;
  secondsFromStart?: number;
  source?: string;
};

type DialogueEntry = {
  speaker: "User" | "AI";
  text: string;
  at: string | null;
  secondsFromStart: number | null;
};

const clampLimit = (value: number) => {
  if (Number.isNaN(value) || value <= 0) return 20;
  return Math.max(1, Math.min(100, Math.floor(value)));
};

const LINE_BREAK_PATTERNS = [/\r\n/g, /\r/g, /\\r\\n/g, /\\n/g, /\\r/g];

const normalizeLineBreaks = (value: string) => {
  let normalized = value;
  for (const pattern of LINE_BREAK_PATTERNS) {
    normalized = normalized.replace(pattern, "\n");
  }
  return normalized
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
};

const safeDate = (value?: string | null) => {
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : ms;
};

const computeDurationSeconds = (call: any) => {
  if (typeof call?.duration === "number") {
    return Math.max(0, Math.round(call.duration));
  }
  const startMs = safeDate(call?.startedAt ?? call?.createdAt);
  const endMs = safeDate(call?.endedAt ?? call?.updatedAt);
  if (!startMs || !endMs || endMs < startMs) return null;
  return Math.max(0, Math.round((endMs - startMs) / 1000));
};

const deriveCustomerNumber = (call: any) =>
  call?.customer?.number ??
  call?.customer?.phoneNumber ??
  call?.customer?.contact?.phoneNumber ??
  call?.customer?.contact?.number ??
  call?.customer?.primaryPhoneNumber ??
  call?.customerNumber ??
  null;

const summarizeAnalysis = (call: any) => {
  const raw =
    call?.analysis?.summary?.description ??
    call?.analysis?.summary?.summary ??
    call?.analysis?.summary?.overview ??
    null;
  return typeof raw === "string" ? normalizeLineBreaks(raw) : raw;
};

const toCallSummary = (call: any) => {
  const artifact = call?.artifact ?? {};
  const recording = artifact?.recording ?? {};

  const recordingMono =
    recording?.mono ??
    recording?.monoUrl ??
    null;

  const recordingStereo =
    recording?.stereo ??
    recording?.stereoUrl ??
    call?.stereoRecordingUrl ??
    null;

  const recordingVideo =
    recording?.video ??
    recording?.videoUrl ??
    call?.videoRecordingUrl ??
    null;

  const recordingUrl =
    call?.recordingUrl ??
    artifact?.recordingUrl ??
    recordingMono ??
    recordingStereo ??
    recordingVideo ??
    null;

  return {
    id: call?.id ?? "",
    assistantId: call?.assistantId ?? null,
    type: call?.type ?? null,
    status: call?.status ?? null,
    startedAt: call?.startedAt ?? call?.createdAt ?? null,
    endedAt: call?.endedAt ?? call?.updatedAt ?? null,
    durationSeconds: computeDurationSeconds(call),
    customerNumber: deriveCustomerNumber(call),
    endedReason: call?.endedReason ?? null,
    costUsd: typeof call?.cost === "number" ? call.cost : null,
    recordingMono,
    recordingStereo,
    recordingVideo,
    recordingUrl,
    summary: summarizeAnalysis(call),
  };
};

const partToText = (part: ChatPart): string => {
  if (!part) return "";
  if (typeof part === "string") return part;
  if (typeof (part as any).text === "string") return (part as any).text as string;
  if (typeof (part as any).message === "string") return (part as any).message as string;
  return "";
};

const contentToText = (content?: ChatPart | ChatPart[], fallback?: string) => {
  if (!content) return fallback ?? "";
  const arr = Array.isArray(content) ? content : [content];
  const pieces = arr
    .map((item) => partToText(item).trim())
    .filter(Boolean);
  const joined = pieces.join("\n").trim();
  const base = joined || fallback || "";
  return base ? normalizeLineBreaks(base) : base;
};

const normalizedRole = (value: unknown) => {
  if (typeof value !== "string") return "";
  const normalized = value.toLowerCase();
  if (["assistant", "bot", "ai", "agent"].includes(normalized)) {
    return "assistant";
  }
  if (["user", "customer", "caller", "human"].includes(normalized)) {
    return "user";
  }
  return normalized;
};

const toDialogue = (messages?: ChatMessage[]): DialogueEntry[] => {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((message) => {
      const role = normalizedRole(message?.role);
      return role === "user" || role === "assistant";
    })
    .map((message) => {
      const role = normalizedRole(message?.role);
      const fallback = typeof message?.message === "string" ? message.message : undefined;
      const textValue = contentToText(message?.content, fallback).trim();
      return {
        speaker: (role === "assistant" ? "AI" : "User") as "AI" | "User",
        text: textValue,
        at: typeof message?.createdAt === "string" ? message.createdAt : null,
        secondsFromStart:
          typeof message?.secondsFromStart === "number" ? message.secondsFromStart : null,
      };
    })
    .filter((entry) => entry.text.length > 0);
};

const toTranscriptEntries = (messages?: any[]) => {
  const dialogue = toDialogue(messages as ChatMessage[] | undefined);
  return dialogue.map((entry, index) => ({
    id: `${entry.speaker}-${index}`,
    role: entry.speaker,
    message: entry.text,
    time: null,
    secondsFromStart: entry.secondsFromStart,
    source: null,
  }));
};

router.get("/api/metrics/calls", async (req, res) => {
  const defaultTo = new Date().toISOString().slice(0, 10);
  const defaultFrom = new Date(Date.now() - 7 * DAY_MS).toISOString().slice(0, 10);

  const fromRaw = isoDateOnly(req.query.from as string, defaultFrom);
  const toRaw = isoDateOnly(req.query.to as string, defaultTo);

  if (fromRaw > toRaw) {
    return res.status(400).json({ message: "from must be before to" });
  }

  let assistantId: string | null;
  try {
    assistantId = await resolveAssistantId(req.user?.id, req.query.assistantId as string | undefined);
  } catch (error: any) {
    console.error("metrics.calls: failed to resolve assistant", error);
    // If explicit ID failed verification, it throws.
    // If user has no agent, it returns null.
    if (error.message === "Assistant not found or access denied") {
        return res.status(403).json({ message: error.message });
    }
    return res.status(502).json({ message: "Unable to load assistant", detail: error?.message ?? String(error) });
  }

  if (!assistantId) {
    // If no assistant found for user, return empty stats or specific 404
    // Frontend expects 404 to show "No agent configured" empty state?
    // CallMetrics.tsx checks `data` null or err.
    // VoiceAgents.tsx checks `agentId`.
    // Let's return 404 but with clear message.
    return res.status(404).json({ message: "No assistant configured for this account" });
  }

  const statsQuery = {
    queries: [
      {
        table: "call",
        name: "callStats",
        timeRange: {
          start: startOfDayIso(fromRaw),
          end: endOfDayIso(toRaw),
        },
        operations: [
          { operation: "count", column: "id", alias: "callCount" },
          { operation: "sum", column: "duration", alias: "durationSeconds" },
        ],
        groupBy: ["assistantId" as const],

      },
    ],
  };

  const historyQuery = {
    queries: [
      {
        table: "call",
        name: "minutesHistory",
        timeRange: {
          start: startOfDayIso(fromRaw),
          end: endOfDayIso(toRaw),
          step: "day",
        },
        operations: [{ operation: "history", column: "minutesUsed", alias: "minutesUsed" }],
        groupBy: ["assistantId" as const],
      },
    ],
  };

  try {

    const [statsResponse, historyResponse] = await Promise.all([

      fetch("https://api.vapi.ai/analytics", {

        method: "POST",

        headers: {

          Authorization: `Bearer ${process.env.VAPI_API_KEY!}`,

          "Content-Type": "application/json",

        },

        body: JSON.stringify(statsQuery),

      }),

      fetch("https://api.vapi.ai/analytics", {

        method: "POST",

        headers: {

          Authorization: `Bearer ${process.env.VAPI_API_KEY!}`,

          "Content-Type": "application/json",

        },

        body: JSON.stringify(historyQuery),

      }),

    ]);



    if (!statsResponse.ok) {

      return res

        .status(502)

        .json({ message: "Vapi analytics error", detail: await statsResponse.text().catch(() => "") });

    }



    if (!historyResponse.ok) {

      return res

        .status(502)

        .json({ message: "Vapi analytics history error", detail: await historyResponse.text().catch(() => "") });

    }



    const statsRows = (await statsResponse.json()) as AnalyticsQueryResult[];

    const statsEntry = Array.isArray(statsRows) ? statsRows.find((entry) => entry?.name === "callStats") : null;

    const statsResultRows = Array.isArray(statsEntry?.result) ? (statsEntry?.result as AnalyticsRow[]) : [];

    const statsRow = statsResultRows.find((entry) => entry?.assistantId === assistantId);

    const callCount = Number(statsRow?.callCount ?? statsRow?.countid ?? 0);

    const minutesUsedRaw = statsRow?.minutesUsed ?? statsRow?.summminutesUsed;
    const minutesUsedFromStats = minutesUsedRaw == null ? Number.NaN : Number(minutesUsedRaw);
    const durationSecondsRaw = statsRow?.durationSeconds ?? statsRow?.duration ?? statsRow?.sumduration;
    const durationSeconds = durationSecondsRaw == null ? Number.NaN : Number(durationSecondsRaw);
    const minutesUsed = Number.isFinite(minutesUsedFromStats)
      ? minutesUsedFromStats
      : Number.isFinite(durationSeconds)
        ? Math.round(((durationSeconds / 60) + Number.EPSILON) * 100) / 100
        : 0;



    const historyPayload = (await historyResponse.json()) as AnalyticsQueryResult[] | { results?: AnalyticsQueryResult[] };

    const historyEntries = Array.isArray(historyPayload)

      ? historyPayload

      : Array.isArray((historyPayload as any)?.results)

      ? ((historyPayload as any).results as AnalyticsQueryResult[])

      : [];

    const minutesEntry = historyEntries.find((entry) => entry?.name === "minutesHistory") ?? historyEntries[0];

    const minutesResult = Array.isArray(minutesEntry?.result) ? minutesEntry.result : [];

    const minutesRowsMatchingAssistant =
      typeof assistantId === "string"
        ? minutesResult.filter((entry: any) => entry?.assistantId === assistantId)
        : minutesResult;

    const minutesRows = minutesRowsMatchingAssistant.length > 0 ? minutesRowsMatchingAssistant : minutesResult;

    const minutesHistory = minutesRows.flatMap((entry: any) => {

      if (Array.isArray(entry?.history)) {

        return entry.history.map((point: any) => ({

          timestamp: point?.timestamp ?? entry?.timestamp ?? null,

          value: Number(point?.value ?? 0) || 0,

        }));

      }

      return [];

    });



    res.json({

      from: fromRaw,

      to: toRaw,

      assistantId: assistantId ?? null,

      callCount,

      minutesUsed,

      minutesHistory,

    });

  } catch (err) {

    res.status(500).json({ message: "Failed to load Vapi analytics", detail: err instanceof Error ? err.message : String(err) });

  }
});


router.get("/api/metrics/calls/history", async (req, res) => {
  const defaultTo = new Date().toISOString().slice(0, 10);
  const defaultFrom = new Date(Date.now() - 7 * DAY_MS).toISOString().slice(0, 10);

  const fromRaw = isoDateOnly(req.query.from as string, defaultFrom);
  const toRaw = isoDateOnly(req.query.to as string, defaultTo);
  const limit = clampLimit(Number(req.query.limit));

  if (fromRaw > toRaw) {
    return res.status(400).json({ message: "from must be before to" });
  }

  let assistantId: string | null;
  try {
    assistantId = await resolveAssistantId(req.user?.id, req.query.assistantId as string | undefined);
  } catch (error: any) {
    console.error("metrics.calls.history: assistant lookup failed", error);
    if (error.message === "Assistant not found or access denied") {
        return res.status(403).json({ message: error.message });
    }
    return res.status(502).json({ message: "Unable to load assistant", detail: error?.message ?? String(error) });
  }

  if (!assistantId) {
    return res.status(404).json({ message: "No assistant configured for this account" });
  }

  try {
    const client = getVapiClient();
    const calls = await client.calls.list({
      assistantId,
      limit,
      createdAtGe: startOfDayIso(fromRaw),
      createdAtLe: endOfDayIso(toRaw),
    });

    const summaries = Array.isArray(calls) ? calls.map(toCallSummary) : [];
    res.json({ from: fromRaw, to: toRaw, assistantId, calls: summaries });
  } catch (error: any) {
    console.error("metrics.calls.history: list failed", error);
    const status = typeof error?.status === "number" ? error.status : 502;
    res.status(status).json({ message: "Unable to load calls", detail: error?.message ?? String(error) });
  }
});

router.get("/api/metrics/calls/:id", async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: "Call id is required" });
  }

  try {
    const client = getVapiClient();
    const call = await client.calls.get(id);
    const summary = toCallSummary(call);
    const transcript = toTranscriptEntries(call?.messages);
    res.json({
      ...summary,
      status: call?.status ?? null,
      type: call?.type ?? null,
      analysisSummary: summarizeAnalysis(call),
      recordingUrl: summary.recordingUrl, // Use the one extracted by toCallSummary which is more robust
      transcript,
    });
  } catch (error: any) {
    console.error("metrics.calls.detail: failed", error);
    const status = typeof error?.status === "number" ? error.status : 502;
    res.status(status).json({ message: "Unable to load call", detail: error?.message ?? String(error) });
  }
});

export default router;
