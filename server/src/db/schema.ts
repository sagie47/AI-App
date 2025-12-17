import { boolean, integer, jsonb, pgTable, text, timestamp, uuid, varchar, bigint, pgEnum, index, uniqueIndex, numeric } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const callStatusEnum = pgEnum("call_status", [
  "queued",
  "ringing",
  "in_progress",
  "completed",
  "failed",
  "no_answer",
]);

export const callDirectionEnum = pgEnum("call_direction", [
  "inbound",
  "outbound",
]);

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: varchar("clerk_id", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: text("name"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
}, (table) => ({
  clerkIdIdx: index("users_clerk_id_idx").on(table.clerkId),
}));

export const agentsTable = pgTable("agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  vapiAssistantId: text("vapi_assistant_id").notNull(),
  name: text("name"),
  settings: jsonb("settings").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
}, (table) => ({
  vapiAssistantUnique: uniqueIndex("agents_vapi_assistant_unique").on(table.vapiAssistantId),
  userIdIdx: index("agents_user_id_idx").on(table.userId),
}));

export const phoneNumbersTable = pgTable("phone_numbers", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  agentId: uuid("agent_id").references(() => agentsTable.id, { onDelete: "set null" }),
  e164Number: varchar("e164_number", { length: 32 }).notNull(),
  telnyxNumberId: text("telnyx_number_id").notNull(),
  vapiNumberId: text("vapi_number_id"),
  label: text("label"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("phone_numbers_user_id_idx").on(table.userId),
  agentIdIdx: index("phone_numbers_agent_id_idx").on(table.agentId),
  e164Unique: uniqueIndex("phone_numbers_e164_unique").on(table.e164Number),
  telnyxUnique: uniqueIndex("phone_numbers_telnyx_unique").on(table.telnyxNumberId),
}));

export const callsTable = pgTable("calls", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  agentId: uuid("agent_id").references(() => agentsTable.id, { onDelete: "cascade" }).notNull(),
  phoneNumberId: uuid("phone_number_id").references(() => phoneNumbersTable.id, { onDelete: "set null" }),
  vapiCallId: text("vapi_call_id").notNull().unique(),
  status: callStatusEnum("status").notNull(),
  direction: callDirectionEnum("direction").notNull().default("inbound"),
  duration: integer("duration_sec"),
  recipient: text("recipient"),
  fromNumber: text("from_number"),
  recordingUrl: text("recording_url"),
  transcriptId: uuid("transcript_id"),
  rawPayload: jsonb("raw_payload"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("calls_user_id_idx").on(table.userId),
  agentIdIdx: index("calls_agent_id_idx").on(table.agentId),
  startedAtIdx: index("calls_started_at_idx").on(table.startedAt),
  phoneNumberIdIdx: index("calls_phone_number_id_idx").on(table.phoneNumberId),
}));

export const filesTable = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  agentId: uuid("agent_id").references(() => agentsTable.id, { onDelete: "set null" }),
  storageKey: text("storage_key").notNull(),
  originalName: text("original_name"),
  mimeType: text("mime_type"),
  sizeBytes: bigint("size_bytes", { mode: "number" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("files_user_id_idx").on(table.userId),
  agentIdIdx: index("files_agent_id_idx").on(table.agentId),
}));

export const usageEventsTable = pgTable("usage_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  agentId: uuid("agent_id").references(() => agentsTable.id, { onDelete: "set null" }),
  callId: uuid("call_id").references(() => callsTable.id, { onDelete: "set null" }),
  source: text("source").notNull(),
  metric: text("metric").notNull(),
  quantity: numeric("quantity", { precision: 20, scale: 6 }).notNull(),
  unitCost: numeric("unit_cost", { precision: 10, scale: 6 }),
  currency: text("currency").default("USD").notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("usage_events_user_id_idx").on(table.userId),
  callIdIdx: index("usage_events_call_id_idx").on(table.callId),
  occurredAtIdx: index("usage_events_occurred_at_idx").on(table.occurredAt),
}));

export const transcriptsTable = pgTable("transcripts", {
  id: uuid("id").primaryKey().defaultRandom(),
  callId: uuid("call_id").references(() => callsTable.id, { onDelete: "cascade" }).notNull(),
  text: text("text").notNull(),
  summary: text("summary"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(usersTable, ({ many }) => ({
  agents: many(agentsTable),
  calls: many(callsTable),
  files: many(filesTable),
  usageEvents: many(usageEventsTable),
  phoneNumbers: many(phoneNumbersTable),
}));

export const agentsRelations = relations(agentsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [agentsTable.userId],
    references: [usersTable.id],
  }),
  calls: many(callsTable),
  files: many(filesTable),
  phoneNumbers: many(phoneNumbersTable),
}));

export const phoneNumbersRelations = relations(phoneNumbersTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [phoneNumbersTable.userId],
    references: [usersTable.id],
  }),
  agent: one(agentsTable, {
    fields: [phoneNumbersTable.agentId],
    references: [agentsTable.id],
  }),
}));

export const callsRelations = relations(callsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [callsTable.userId],
    references: [usersTable.id],
  }),
  agent: one(agentsTable, {
    fields: [callsTable.agentId],
    references: [agentsTable.id],
  }),
  phoneNumber: one(phoneNumbersTable, {
    fields: [callsTable.phoneNumberId],
    references: [phoneNumbersTable.id],
  }),
}));

export const filesRelations = relations(filesTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [filesTable.userId],
    references: [usersTable.id],
  }),
  agent: one(agentsTable, {
    fields: [filesTable.agentId],
    references: [agentsTable.id],
  }),
}));

export const usageEventsRelations = relations(usageEventsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [usageEventsTable.userId],
    references: [usersTable.id],
  }),
  agent: one(agentsTable, {
    fields: [usageEventsTable.agentId],
    references: [agentsTable.id],
  }),
  call: one(callsTable, {
    fields: [usageEventsTable.callId],
    references: [callsTable.id],
  }),
}));