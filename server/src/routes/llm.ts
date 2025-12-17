import { Router } from "express";

const router = Router();

// LLM webhook (if you configure "model: webhook" in Vapi)
router.post("/chat", async (req, res) => {
  // For now reply with a canned message so the voice speaks
  const text = "Hello! Your backend webhook is wired up.";
  res.json({ text });
});

export default router;