import "./load-env.js";
import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../db/schema.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Reuse HTTP connections in serverless/edge environments (Neon best practice).
neonConfig.fetchConnectionCache = true;

const sql = neon(connectionString);

// @ts-ignore
export const db = drizzle(sql, { schema });
