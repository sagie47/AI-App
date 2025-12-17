import { Router } from "express";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getVapiClient } from "../vapi.js";
import { DEFAULT_LLM, DEFAULT_VOICE } from "../config/ai.js";
import { buildModelConfigFromUrl } from "../services/model-config-from-url.js";
import { db } from "../config/database.js";
import { agentsTable } from "../db/schema.js";
import { requireAuth, syncUser } from "../middleware/auth.js";

const router = Router();

// Apply Auth Middleware
router.use(requireAuth, syncUser);

const sanitizeAssistantName = (name: string, maxLength = 40) => {
  const trimmed = name.trim();
  if (trimmed.length <= maxLength) return trimmed;
  // Keep readable while satisfying provider constraint
  return `${trimmed.slice(0, maxLength - 3).trimEnd()}...`;
};

export const DEFAULT_SYSTEM_PROMPT =
  "You are a polite, concise receptionist. Collect name/number, answer common questions, offer booking or to take a message. 30 words per reply.";

const LlmMessageSchema = z.object({
  role: z.string(),
  content: z.string(),
});

const VoiceSchema = z.object({
  provider: z.string().optional(),
  voiceId: z.string().optional(),
});

const ModelSchema = z.object({
  provider: z.string().optional(),
  model: z.string().optional(),
  knowledgeBaseId: z.string().trim().optional(),
  messages: z.array(LlmMessageSchema).optional(),
});

const FallbackResponsesSchema = z.object({
  didntUnderstand: z.string().optional(),
  cantHelp: z.string().optional(),
});

const BehaviorSchema = z.object({
  firstMessage: z.string().optional(),
  bargeIn: z.boolean().optional(),
  maxSilenceMs: z.number().optional(),
  confirmationPrompts: z.boolean().optional(),
  humanHandoffDetection: z.boolean().optional(),
  transferNumber: z.string().optional(),
  responseSpeed: z.number().optional(),
  fallbackResponses: FallbackResponsesSchema.optional(),
});

const BuildConfigFromUrlSchema = z.object({
  url: z.string().trim().min(1, "URL is required"),
});

const AssistantDTOSchema = z.object({
  id: z.string(),
  name: z.string(),
  script: z.string(),
  voice: VoiceSchema.optional(),
  llm: z.object({
    provider: z.string(),
    model: z.string(),
    knowledgeBaseId: z.string().optional(),
    messages: z.array(LlmMessageSchema).optional(),
  }),
  behavior: BehaviorSchema.optional(),
});

const CreateAssistantSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  script: z.string().trim().min(1, "Script is required"),
  voiceId: z.string().optional(),
  voice: VoiceSchema.optional(),
  model: ModelSchema.optional(),
  behavior: BehaviorSchema.optional(),
});

const UpdateAssistantSchema = z
  .object({
    name: z.string().trim().optional(),
    script: z.string().trim().optional(),
    firstMessage: z.string().trim().optional(),
    voiceId: z.string().optional(),
    voice: VoiceSchema.optional(),
    model: ModelSchema.optional(),
    behavior: BehaviorSchema.optional(),
  })
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: "No updatable fields provided",
  });

const respondWithError = (res: any, scope: string, error: any, payload?: any) => {
  let status = 500;
  let message = "An unexpected error occurred.";
  let details;

  if (error instanceof z.ZodError) {
    status = 400;
    message = "Validation failed";
    details = error.errors;
  } else if (error?.isVapiError) {
    status = error.status || 502;
    message = error.message;
  } else {
    status = typeof error?.status === "number" ? error.status : 502;
    message = error?.message || String(error);
  }

  console.error(`${scope} error:`, message, {
    status,
    details,
    payload,
    originalError: error,
  });

  res.status(status).json({ error: message, ...(details ? { details } : {}) });
};

const buildModelPayload = (
  model: z.infer<typeof ModelSchema> | undefined,
  forceDefaultMessages: boolean,
) => {
  const provider = model?.provider?.trim() || DEFAULT_LLM.provider;
  const modelName = model?.model?.trim() || DEFAULT_LLM.model;
  const knowledgeBaseId = model?.knowledgeBaseId?.trim();

  const normalizedMessages =
    model?.messages && model.messages.length
      ? model.messages.map((message) => ({
          role: message.role,
          content: message.content,
        }))
      : undefined;

  const payload: Record<string, any> = {
    provider,
    model: modelName,
  };

  if (knowledgeBaseId) {
    payload.knowledgeBaseId = knowledgeBaseId;
  }

  if (normalizedMessages) {
    payload.messages = normalizedMessages;
  } else if (forceDefaultMessages) {
    payload.messages = [{ role: "system", content: DEFAULT_SYSTEM_PROMPT }];
  }

  return payload;
};

const buildVoicePayload = (voice: z.infer<typeof VoiceSchema> | undefined, voiceId?: string) => {
  const requestedProvider = voice?.provider?.trim();
  const requestedVoiceId = voice?.voiceId?.trim() || voiceId?.trim();

  if (!requestedProvider && !requestedVoiceId) {
    if (!DEFAULT_VOICE) {
      return undefined;
    }
    return { ...DEFAULT_VOICE };
  }

  const provider = requestedProvider || DEFAULT_VOICE?.provider || "11labs";

  if (!requestedVoiceId && !DEFAULT_VOICE?.voiceId) {
    return { provider };
  }

  return {
    provider,
    voiceId: requestedVoiceId || DEFAULT_VOICE?.voiceId,
  };
};

const toDTO = (assistant: any) => {
  const dto = AssistantDTOSchema.parse({
    id: String(assistant?.id ?? ""),
    name: String(assistant?.name ?? ""),
    script: typeof assistant?.firstMessage === "string" ? assistant.firstMessage : "",
    llm: {
      provider: assistant?.model?.provider || DEFAULT_LLM.provider,
      model: assistant?.model?.model || DEFAULT_LLM.model,
      ...(typeof assistant?.model?.knowledgeBaseId === "string" &&
      assistant.model.knowledgeBaseId.trim()
        ? { knowledgeBaseId: assistant.model.knowledgeBaseId.trim() }
        : {}),
      messages:
        assistant?.model?.messages ??
        (assistant?.conversationSettings?.instructions
          ? [{ role: "system", content: assistant.conversationSettings.instructions }]
          : undefined),
    },
    ...(assistant?.voice && assistant.voice.provider && assistant.voice.voiceId
      ? { voice: { provider: assistant.voice.provider, voiceId: assistant.voice.voiceId } }
      : {}),
  });

  return dto;
};

const buildCreatePayload = (input: z.infer<typeof CreateAssistantSchema>) => {
  const modelPayload = buildModelPayload(input.model, true);

  if (!modelPayload.messages) {
    modelPayload.messages = [{ role: "system", content: DEFAULT_SYSTEM_PROMPT }];
  }

  return {
    name: sanitizeAssistantName(input.name),
    firstMessage: input.script,
    model: modelPayload,
    artifactPlan: { recordingEnabled: true, videoRecordingEnabled: false },
    ...(buildVoicePayload(input.voice, input.voiceId)
      ? { voice: buildVoicePayload(input.voice, input.voiceId) }
      : {}),
  };
};

const buildUpdatePayload = (input: z.infer<typeof UpdateAssistantSchema>) => {
  const payload: Record<string, any> = {};

  if (input.name) {
    payload.name = sanitizeAssistantName(input.name);
  }

  const nextScript = input.script || input.firstMessage;
  if (nextScript) {
    payload.firstMessage = nextScript;
  }

  if (input.model) {
    const modelPayload = buildModelPayload(input.model, false);
    if (modelPayload.messages === undefined && input.model.messages === undefined) {
      delete modelPayload.messages;
    }
    payload.model = modelPayload;
  }

  if (input.voice || input.voiceId) {
    const voicePayload = buildVoicePayload(input.voice, input.voiceId);
    if (voicePayload) {
      payload.voice = voicePayload;
    }
  }

  if (!Object.keys(payload).length) {
    throw new z.ZodError([
      {
        code: "custom",
        message: "No updatable fields provided",
        path: [],
      },
    ]);
  }

  return payload;
};

router.post("/model-config/from-url", async (req, res) => {
  try {
    const { url } = BuildConfigFromUrlSchema.parse(req.body);
    const result = await buildModelConfigFromUrl(url);
    res.json(result);
  } catch (error: any) {
    respondWithError(res, "assistants:model-config-from-url", error, req.body);
  }
});

router.get("/", async (req, res) => {
  try {
    // List local agents for the user
    const agents = await db
      .select()
      .from(agentsTable)
      .where(eq(agentsTable.userId, req.user!.id));

    res.json(
      agents.map((a) =>
        toDTO({
          ...((a.settings as any) || {}),
          id: a.vapiAssistantId, // Return Vapi ID to frontend
          name: a.name,
        })
      )
    );
  } catch (error: any) {
    respondWithError(res, "assistants:list", error);
  }
});

router.get("/:id", async (req, res) => {
  try {
    const client = getVapiClient();
    const assistant = await client.assistants.get(req.params.id);
    res.json(toDTO(assistant));
  } catch (error: any) {
    respondWithError(res, "assistants:get", error, { id: req.params.id });
  }
});

router.post("/", async (req, res) => {
  try {
    const validatedBody = CreateAssistantSchema.parse(req.body);
    const payload = buildCreatePayload(validatedBody);
    const client = getVapiClient();
    const response = await client.assistants.create(payload as any);

    // Persist to local DB
    try {
      await db.insert(agentsTable).values({
        userId: req.user!.id,
        vapiAssistantId: response.id,
        name: response.name || "Untitled Agent",
        voiceId: (response.voice as any)?.voiceId,
        settings: response as any,
      });
    } catch (dbError) {
      console.error("Failed to persist agent to local DB:", dbError);
    }

    res.status(201).json(toDTO(response));
  } catch (error: any) {
    respondWithError(res, "assistants:create", error, req.body);
  }
});

router.post("/simple", async (req, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const primaryScriptRaw =
      typeof req.body?.firstMessage === "string" && req.body.firstMessage.trim()
        ? req.body.firstMessage.trim()
        : typeof req.body?.script === "string"
        ? req.body.script.trim()
        : "";

    if (!name || !primaryScriptRaw) {
      return res.status(400).json({ error: "name and firstMessage are required" });
    }

    const normalized = {
      ...req.body,
      name,
      script: primaryScriptRaw,
    } as Record<string, unknown>;

    const validatedBody = CreateAssistantSchema.parse(normalized);
    const payload = buildCreatePayload(validatedBody);

    const client = getVapiClient();
    const response = await client.assistants.create(payload as any);

    // Persist to local DB
    try {
      await db.insert(agentsTable).values({
        userId: req.user!.id,
        vapiAssistantId: response.id,
        name: response.name || "Untitled Agent",
        voiceId: response.voice?.voiceId,
        settings: response as any,
      });
    } catch (dbError) {
      console.error("Failed to persist simple agent to local DB:", dbError);
      return res.status(500).json({ error: "agent_persist_failed" });
    }

    res.status(201).json(toDTO(response));
  } catch (error: any) {
    respondWithError(res, "assistants:simple", error, req.body);
  }
});

const updateAssistant = async (req: any, res: any) => {
  try {
    const validatedBody = UpdateAssistantSchema.parse(req.body);
    const payload = buildUpdatePayload(validatedBody);
    const client = getVapiClient();
    const response = await client.assistants.update(req.params.id, payload as any);

    // Update local DB
    try {
      // Check if agent exists first and belongs to user
      // req.params.id is Vapi ID
      const [existing] = await db
        .select()
        .from(agentsTable)
        .where(and(eq(agentsTable.vapiAssistantId, req.params.id), eq(agentsTable.userId, req.user!.id)));

      if (existing) {
        await db
          .update(agentsTable)
          .set({
            name: response.name || existing.name,
            voiceId: (response.voice as any)?.voiceId || existing.voiceId,
            settings: response as any,
            updatedAt: new Date(),
          })
          .where(eq(agentsTable.id, existing.id)); // Use internal ID for update
      } else {
        // Fallback: insert if missing (using Vapi ID)
        await db
          .insert(agentsTable)
          .values({
            userId: req.user!.id,
            vapiAssistantId: response.id,
            name: response.name || "Untitled Agent",
            voiceId: (response.voice as any)?.voiceId,
            settings: response as any,
          });
          // Cannot simple onConflict update because vapiAssistantId constraint might not be set as unique in schema explicitly?
          // I didn't set unique on vapiAssistantId in schema! I should have.
          // But I can query first (which I did).
      }
    } catch (dbError) {
      console.error("Failed to update agent in local DB:", dbError);
    }

    res.json(toDTO(response));
  } catch (error: any) {
    respondWithError(res, "assistants:update", error, { id: req.params.id, body: req.body });
  }
};

router.patch("/:id", updateAssistant);
router.put("/:id", updateAssistant);

router.delete("/:id", async (req, res) => {
  try {
    // Only delete if it belongs to user
    const [existing] = await db
      .select()
      .from(agentsTable)
      .where(and(eq(agentsTable.vapiAssistantId, req.params.id), eq(agentsTable.userId, req.user!.id)));

    if (!existing) {
      const [someoneElses] = await db
        .select()
        .from(agentsTable)
        .where(eq(agentsTable.vapiAssistantId, req.params.id));
      if (someoneElses) {
        return res.status(403).json({ error: "Forbidden" });
      }
    }

    const client = getVapiClient();
    await client.assistants.delete(req.params.id);

    // Remove from local DB
    try {
      if (existing) {
        await db.delete(agentsTable).where(eq(agentsTable.id, existing.id));
      }
    } catch (dbError) {
      console.error("Failed to delete agent from local DB:", dbError);
    }

    res.status(204).send();
  } catch (error: any) {
    respondWithError(res, "assistants:delete", error, { id: req.params.id });
  }
});

export default router;

