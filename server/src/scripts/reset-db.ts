import "../config/load-env.js";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL!;
const sql = neon(connectionString);

async function reset() {
  try {
    console.log("Dropping tables...");
    await sql`DROP TABLE IF EXISTS "transcripts" CASCADE`;
    await sql`DROP TABLE IF EXISTS "usage_events" CASCADE`;
    await sql`DROP TABLE IF EXISTS "files" CASCADE`;
    await sql`DROP TABLE IF EXISTS "calls" CASCADE`;
    await sql`DROP TABLE IF EXISTS "phone_numbers" CASCADE`;
    await sql`DROP TABLE IF EXISTS "billing" CASCADE`;
    await sql`DROP TABLE IF EXISTS "agents" CASCADE`;
    await sql`DROP TABLE IF EXISTS "users" CASCADE`;
    await sql`DROP TABLE IF EXISTS "drizzle_migrations" CASCADE`;
    console.log("Tables dropped.");
  } catch (e) {
    console.error("Error dropping tables:", e);
  }
}

reset();
