-- Reset schema for Neon (PostgreSQL) to match current drizzle models.
-- NOTE: This drops existing tables; back up data before applying to a non-empty DB.

DROP TABLE IF EXISTS "usage_events" CASCADE;
DROP TABLE IF EXISTS "transcripts" CASCADE;
DROP TABLE IF EXISTS "calls" CASCADE;
DROP TABLE IF EXISTS "phone_numbers" CASCADE;
DROP TABLE IF EXISTS "files" CASCADE;
DROP TABLE IF EXISTS "agents" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;

DROP TYPE IF EXISTS "call_status" CASCADE;
DROP TYPE IF EXISTS "call_direction" CASCADE;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "call_status" AS ENUM ('queued', 'ringing', 'in_progress', 'completed', 'failed', 'no_answer');
CREATE TYPE "call_direction" AS ENUM ('inbound', 'outbound');

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "clerk_id" varchar(255) UNIQUE NOT NULL,
  "email" varchar(255) UNIQUE NOT NULL,
  "name" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "deleted_at" timestamptz
);
CREATE INDEX "users_clerk_id_idx" ON "users" ("clerk_id");

CREATE TABLE "agents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "vapi_assistant_id" text NOT NULL UNIQUE,
  "name" text,
  "settings" jsonb NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "deleted_at" timestamptz
);
CREATE INDEX "agents_user_id_idx" ON "agents" ("user_id");

CREATE TABLE "phone_numbers" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "agent_id" uuid REFERENCES "agents" ("id") ON DELETE SET NULL,
  "e164_number" varchar(32) NOT NULL,
  "telnyx_number_id" text NOT NULL,
  "vapi_number_id" text,
  "label" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "phone_numbers_e164_unique" ON "phone_numbers" ("e164_number");
CREATE UNIQUE INDEX "phone_numbers_telnyx_unique" ON "phone_numbers" ("telnyx_number_id");
CREATE INDEX "phone_numbers_user_id_idx" ON "phone_numbers" ("user_id");
CREATE INDEX "phone_numbers_agent_id_idx" ON "phone_numbers" ("agent_id");

CREATE TABLE "calls" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "agent_id" uuid NOT NULL REFERENCES "agents" ("id") ON DELETE CASCADE,
  "phone_number_id" uuid REFERENCES "phone_numbers" ("id") ON DELETE SET NULL,
  "vapi_call_id" text NOT NULL,
  "status" call_status NOT NULL,
  "direction" call_direction DEFAULT 'inbound' NOT NULL,
  "duration_sec" integer,
  "recipient" text,
  "from_number" text,
  "recording_url" text,
  "transcript_id" uuid,
  "raw_payload" jsonb,
  "started_at" timestamptz,
  "ended_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT "calls_vapi_call_id_unique" UNIQUE ("vapi_call_id")
);
CREATE INDEX "calls_user_id_idx" ON "calls" ("user_id");
CREATE INDEX "calls_agent_id_idx" ON "calls" ("agent_id");
CREATE INDEX "calls_started_at_idx" ON "calls" ("started_at");
CREATE INDEX "calls_phone_number_id_idx" ON "calls" ("phone_number_id");

CREATE TABLE "files" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "agent_id" uuid REFERENCES "agents" ("id") ON DELETE SET NULL,
  "storage_key" text NOT NULL,
  "original_name" text,
  "mime_type" text,
  "size_bytes" bigint,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX "files_user_id_idx" ON "files" ("user_id");
CREATE INDEX "files_agent_id_idx" ON "files" ("agent_id");

CREATE TABLE "usage_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "agent_id" uuid REFERENCES "agents" ("id") ON DELETE SET NULL,
  "call_id" uuid REFERENCES "calls" ("id") ON DELETE SET NULL,
  "source" text NOT NULL,
  "metric" text NOT NULL,
  "quantity" numeric(20,6) NOT NULL,
  "unit_cost" numeric(10,6),
  "currency" text DEFAULT 'USD' NOT NULL,
  "occurred_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX "usage_events_user_id_idx" ON "usage_events" ("user_id");
CREATE INDEX "usage_events_call_id_idx" ON "usage_events" ("call_id");
CREATE INDEX "usage_events_occurred_at_idx" ON "usage_events" ("occurred_at");

CREATE TABLE "transcripts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "call_id" uuid NOT NULL REFERENCES "calls" ("id") ON DELETE CASCADE,
  "text" text NOT NULL,
  "summary" text,
  "metadata" jsonb,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
