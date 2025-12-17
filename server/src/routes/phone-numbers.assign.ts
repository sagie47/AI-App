import type { Request, Response } from "express";
import { Router } from "express";
import { telnyx } from "../telnyx";
import { mapTelnyxStatusToUi } from "../utils/provisioning";
import { requireAuth, syncUser } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, syncUser);

router.post("/api/numbers/assign", async (req: Request, res: Response) => {
  const { e164, assistantId, country } =
    (req.body as {
      e164?: string;
      assistantId?: string;
      country?: string;
      administrativeArea?: string;
    }) ?? {};

  if (!e164) {
    return res.status(400).json({ error: "e164_required" });
  }

  try {
    const order = await telnyx.numberOrders.create({
      phone_numbers: [{ phone_number: e164 }],
      // Optional: wire up your Telnyx resources if needed
      // connection_id: process.env.TELNYX_CONNECTION_ID!,
      // messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID!,
      // billing_group_id: process.env.TELNYX_BILLING_GROUP_ID!,
      customer_reference: `order-${Date.now()}`,
    });

    const provisioningId = order.data.id;
    const status = mapTelnyxStatusToUi(order.data.status);

    return res.status(202).json({
      provisioningId,
      status,
    });
  } catch (err: any) {
    console.error("Error creating Telnyx number order:", err);

    const errors =
      err?.errors ||
      err?.data?.errors ||
      err?.response?.data?.errors ||
      err?.raw?.errors ||
      [];

    const detail =
      Array.isArray(errors) &&
      errors
        .map((e: any) => e?.detail || e?.title)
        .find((d: any) => typeof d === "string" && d.length > 0);

    return res.status(err?.status || 502).json({
      error: detail || err?.message || "number_order_failed",
    });
  }
});

router.get("/api/numbers/assign/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ error: "id_required" });
  }

  try {
    const order = await telnyx.numberOrders.retrieve(id);

    const uiStatus = mapTelnyxStatusToUi(order.data.status);
    const isFailure = order.data.status === "failure";

    return res.json({
      status: uiStatus,
      error: isFailure ? "Carrier rejected this number. Try a different one." : null,
    });
  } catch (err: any) {
    console.error("Error retrieving Telnyx order:", err);

    const errors =
      err?.errors ||
      err?.data?.errors ||
      err?.response?.data?.errors ||
      err?.raw?.errors ||
      [];

    const detail =
      Array.isArray(errors) &&
      errors
        .map((e: any) => e?.detail || e?.title)
        .find((d: any) => typeof d === "string" && d.length > 0);

    return res.status(err?.status || 502).json({
      status: "error",
      error: detail || err?.message || "Unable to refresh provisioning status.",
    });
  }
});

export default router;
