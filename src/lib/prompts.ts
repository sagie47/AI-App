export const DEFAULT_SYSTEM_PROMPT =
  "You are a polite, concise receptionist. Collect name/number, answer common questions, offer booking or to take a message. 30 words per reply.";

export function extractSystemPrompt(a: any): string {
  const msgs = Array.isArray(a?.model?.messages) ? a.model.messages : [];
  return msgs
    .filter((m: any) => m?.role === "system")
    .map((m: any) => String(m?.content ?? ""))
    .join("\n\n")
    .trim();
}

export function buildMessagesWithSystem(existing: any[] | undefined, systemPrompt: string) {
  const base = Array.isArray(existing) ? existing.filter((m) => m?.role !== "system") : [];
  return systemPrompt.trim()
    ? [{ role: "system", content: systemPrompt.trim() }, ...base]
    : base;
}
