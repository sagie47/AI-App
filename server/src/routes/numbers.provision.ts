import type { Request, Response } from "express";
import { Router } from "express";
import { provisionTelnyxNumberForAssistant } from "../telephony/provisionTelnyxVapi";
import { requireAuth, syncUser } from "../middleware/auth.js";
import { db } from "../config/database.js";
import { phoneNumbersTable, agentsTable } from "../db/schema.js";
import { eq } from "drizzle-orm";

const router = Router();

// Protect this route
router.post("/api/numbers/provision", requireAuth as any, syncUser, async (req: Request, res: Response) => {
  try {
    const { assistantId, e164 } = req.body as { assistantId?: string; e164?: string };

    if (!assistantId || !e164) {
      return res.status(400).json({ error: "assistantId_and_e164_required" });
    }

    // Check if user owns the assistant
    const [agent] = await db
      .select()
      .from(agentsTable)
      .where(eq(agentsTable.vapiAssistantId, assistantId))
      .limit(1);

    if (!agent) {
      // In a real app, you might fail here.
      // But if creating a new agent flow is complex, maybe we proceed?
      // No, we need internal agentId for the FK.
      return res.status(404).json({ error: "agent_not_found_locally" });
    }

    if (agent.userId !== req.user!.id) {
        return res.status(403).json({ error: "forbidden" });
    }

    const result = await provisionTelnyxNumberForAssistant({
      assistantId,
      e164Number: e164,
      customerRef: `assistant:${assistantId}`,
    });

    // Save to DB
    await db.insert(phoneNumbersTable).values({
      userId: req.user!.id,
      agentId: agent.id,
      e164Number: result.telnyxE164,
      telnyxNumberId: result.telnyxPhoneNumberId ?? result.telnyxOrder.id,
      vapiNumberId: result.vapiNumber.id,
      label: "Provisioned Number",
    });

    return res.status(201).json({
      telnyxOrderId: result.telnyxOrder.id,
      telnyxStatus: result.telnyxOrder.status,
      telnyxPhoneNumberId: result.telnyxPhoneNumberId ?? null,
      telnyxE164: result.telnyxE164,
      vapiPhoneNumberId: result.vapiNumber.id,
      vapiNumber: result.vapiNumber.number,
      vapiStatus: result.vapiNumber.status,
    });
  } catch (err: any) {
    console.error("Provision Telnyx+Vapi failed", err);
    return res.status(500).json({ error: err?.message ?? "provision_failed" });
  }
});

export default router;
