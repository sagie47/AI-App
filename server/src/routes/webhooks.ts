import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../config/database.js";
import { callsTable, agentsTable, phoneNumbersTable } from "../db/schema.js";

const router = Router();

// Vapi event webhook (call.started, speech.recognized, call.ended, etc.)
router.post("/vapi/webhook", async (req, res) => {
  const { type, call } = req.body.message || req.body; // Handle wrapped or raw

  console.log("Vapi event", type, call?.id);

  try {
    if (type === "call-started" || type === "call.started") {
      // Find internal agent ID
      const [agent] = await db
        .select()
        .from(agentsTable)
        .where(eq(agentsTable.vapiAssistantId, call.assistantId))
        .limit(1);

      if (!agent) {
        console.warn(`Webhook: Agent ${call.assistantId} not found locally.`);
        return res.sendStatus(200); // Ack but skip
      }

      // Lookup Phone Number
      let phoneNumberId: string | null = null;
      if (call.phoneNumberId) {
        const [ph] = await db
          .select()
          .from(phoneNumbersTable)
          .where(eq(phoneNumbersTable.vapiNumberId, call.phoneNumberId))
          .limit(1);
        if (ph) phoneNumberId = ph.id;
      }

      await db
        .insert(callsTable)
        .values({
          vapiCallId: call.id,
          userId: agent.userId, // Denormalized
          agentId: agent.id,
          phoneNumberId: phoneNumberId, // Link to phone number
          recipient: call.customer?.number || "unknown",
          status: "in_progress",
          duration: 0,
          startedAt: new Date(),
        })
        .onConflictDoNothing();
    } else if (type === "call-ended" || type === "call.ended" || type === "end-of-call-report") {
      const durationSeconds = call.duration || 0;
      const duration = typeof req.body.endedReason === "string" ? req.body.costBreakdown?.duration : durationSeconds;

      // Update by vapiCallId
      await db
        .update(callsTable)
        .set({
          status: "completed",
          duration: Math.round(Number(duration) || 0),
          endedAt: new Date(),
          recordingUrl: call.recordingUrl || call.artifact?.recordingUrl,
          rawPayload: req.body,
        })
        .where(eq(callsTable.vapiCallId, call.id));
    }
  } catch (err) {
    console.error("Webhook DB error:", err);
  }

  res.sendStatus(200);
});

// LLM webhook (if you configure "model: webhook" in Vapi)
router.post("/llm/chat", async (req, res) => {
  // For now reply with a canned message so the voice speaks
  const text = "Hello! Your backend webhook is wired up.";
  res.json({ text });
});

export default router;