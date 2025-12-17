import "../config/load-env.js";
import { db } from "../config/database.js";
import { agentsTable, callsTable, usersTable } from "../db/schema.js";
import { getVapiClient } from "../vapi.js";
import { eq } from "drizzle-orm";

async function backfill() {
  console.log("Starting backfill...");
  const client = getVapiClient();

  // 1. Ensure Default User
  console.log("Ensuring default user...");
  let [user] = await db.select().from(usersTable).limit(1);
  if (!user) {
    [user] = await db
      .insert(usersTable)
      .values({
        clerkId: "demo_user",
        email: "demo@example.com",
      })
      .returning();
    console.log("Created demo user:", user.id);
  } else {
    console.log("Using existing user:", user.id);
  }

  // 2. Backfill Agents
  console.log("Fetching assistants from Vapi...");
  const assistants = await client.assistants.list();
  console.log(`Found ${assistants.length} assistants.`);

  for (const assistant of assistants) {
    await db
      .insert(agentsTable)
      .values({
        userId: user.id,
        vapiAssistantId: assistant.id,
        name: assistant.name || "Untitled Agent",
        settings: assistant as any,
      })
      .onConflictDoUpdate({
        target: agentsTable.vapiAssistantId,
        set: {
          name: assistant.name || "Untitled Agent",
          settings: assistant as any,
          updatedAt: new Date(),
        },
      });
  }
  console.log("Agents synced.");

  // 3. Backfill Calls
  console.log("Fetching calls from Vapi...");
  const calls = await client.calls.list({ limit: 1000 }); // Adjust limit as needed
  console.log(`Found ${calls.length} calls.`);

  let inserted = 0;
  for (const call of calls) {
    if (!call.assistantId) continue;

    // Lookup internal agent ID
    const [agent] = await db
      .select()
      .from(agentsTable)
      .where(eq(agentsTable.vapiAssistantId, call.assistantId))
      .limit(1);

    if (!agent) {
      console.warn(`Skipping call ${call.id}: Agent ${call.assistantId} not found locally.`);
      continue;
    }

    // Calculate duration
    let duration = 0;
    if (call.startedAt && call.endedAt) {
      const start = new Date(call.startedAt).getTime();
      const end = new Date(call.endedAt).getTime();
      duration = Math.round((end - start) / 1000);
    }

    // Map Status
    let status: "queued" | "ringing" | "in_progress" | "completed" | "failed" | "no_answer" = "completed";
    const rawStatus = call.status as string; // Cast to string to allow comparison

    if (rawStatus === "queued" || rawStatus === "ringing" || rawStatus === "in-progress") { // Vapi uses kebab-case
      status = rawStatus === "in-progress" ? "in_progress" : (rawStatus as any);
    } else if (rawStatus === "ended") {
      status = "completed";
    } else {
      status = "completed";
    }

    try {
      await db
        .insert(callsTable)
        .values({
          userId: user.id,
          agentId: agent.id, // Internal ID
          vapiCallId: call.id,
          recipient: call.customer?.number || "unknown",
          status: status,
          duration: duration,
          startedAt: call.startedAt ? new Date(call.startedAt) : null,
          endedAt: call.endedAt ? new Date(call.endedAt) : null,
          createdAt: call.startedAt ? new Date(call.startedAt) : new Date(),
          rawPayload: call as any,
        })
        .onConflictDoNothing();
      inserted++;
    } catch (e) {
        console.warn(`Skipping call ${call.id}: DB Error`, e);
    }
  }
  console.log(`Synced ${inserted} calls.`);
  console.log("Backfill complete.");
}

backfill()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
