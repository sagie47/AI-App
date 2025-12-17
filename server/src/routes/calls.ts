import { Router } from "express";
import { vapi } from "../vapi.js";

const router = Router();

router.post("/", async (req, res) => {
  const { to, assistantId } = req.body || {};
  if (!to || !assistantId) return res.status(400).json({ error: "to and assistantId required" });
  try {
    const call = await vapi("/call", { method: "POST", body: JSON.stringify({ to, assistantId }) });
    res.status(201).json(call);
  } catch (e:any) {
    res.status(502).json({ error: e.message || String(e) });
  }
});

export default router;