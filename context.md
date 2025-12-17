# Supabase Database Model for AI Voice Caller App

## Tables

### users
- `id` (UUID, PRIMARY KEY) - Unique user ID.
- `email` (TEXT, UNIQUE) - User email from Supabase Auth.
- `created_at` (TIMESTAMP) - Account creation date.

### agents
- `id` (UUID, PRIMARY KEY) - Unique agent ID.
- `user_id` (UUID, REFERENCES users(id), ON DELETE CASCADE) - Owner of the agent.
- `name` (TEXT) - Agent's name.
- `description` (TEXT) - Short description of the agent.
- `voice_id` (TEXT) - Reference to ElevenLabs voice.
- `settings` (JSONB) - Stores custom agent settings.
- `created_at` (TIMESTAMP) - Timestamp when the agent was created.

### files (for uploaded knowledge files)
- `id` (UUID, PRIMARY KEY) - Unique file ID.
- `agent_id` (UUID, REFERENCES agents(id), ON DELETE CASCADE) - Linked AI agent.
- `file_url` (TEXT) - Path in Supabase Storage.
- `created_at` (TIMESTAMP) - Upload timestamp.

### calls (for tracking AI voice calls)
- `id` (UUID, PRIMARY KEY) - Unique call ID.
- `agent_id` (UUID, REFERENCES agents(id), ON DELETE CASCADE) - AI agent making the call.
- `recipient` (TEXT) - Phone number called.
- `status` (TEXT) - Call status (`in_progress`, `completed`, `failed`).
- `duration` (INTEGER, NULLABLE) - Length of call in seconds.
- `created_at` (TIMESTAMP) - Call start time.

### billing (for Stripe integration)
- `id` (UUID, PRIMARY KEY) - Unique billing record ID.
- `user_id` (UUID, REFERENCES users(id), ON DELETE CASCADE) - User charged.
- `amount` (INTEGER) - Charged amount in cents.
- `status` (TEXT) - Payment status (`pending`, `paid`, `failed`).
- `created_at` (TIMESTAMP) - Transaction timestamp.

---

## AI Agent Creation Flow:
1️⃣ User logs in via Supabase Auth (Google OAuth).  
2️⃣ User creates an AI Agent. Data is saved in `agents`.  
3️⃣ User uploads knowledge files, stored in `files`.  
4️⃣ User initiates a call via Vapi API. Call logs saved in `calls`.  
5️⃣ Calls longer than X minutes trigger Stripe billing.  

---

## Engineering Best Practices for AI Development
- **Use Supabase `JSONB` for flexible agent settings.**  
- **Set up foreign keys (`REFERENCES users(id)`) for data integrity.**  
- **Use Supabase Storage for file uploads.**  
- **Integrate Stripe webhooks for real-time billing updates.**  
# Agent Schema

## Voice Assistant Agent
- name: String (unique identifier)
- voice: String (selected voice model)
- language: String (primary language)
- personality: Object
  - tone: String (formal/casual/friendly)
  - style: String (professional/conversational)
- commands: Array (list of supported voice commands)
- context: Object (conversation context)

## Task Agent
- id: String (unique identifier)
- type: String (task category)
- status: String (active/pending/completed)
- priority: Number (1-5)
- dependencies: Array (other task IDs)
- context: Object (task-specific context)

## Integration Agent
- id: String (unique identifier)
- service: String (integration name)
- config: Object (integration settings)
- status: String (connected/disconnected)
- permissions: Array (allowed operations)

## Agent Communication
Messages follow the format:
```typescript
{
  sender: string;
  recipient: string;
  type: 'command' | 'response' | 'event';
  payload: any;
  timestamp: number;
}
#	table_name	column_name	data_type	is_nullable
1	agents	id	uuid	NO
2	agents	user_id	uuid	NO
3	agents	vapi_assistant_id	text	NO
4	agents	name	text	YES
5	agents	settings	jsonb	NO
6	agents	is_active	boolean	NO
7	agents	created_at	timestamp with time zone	NO
8	agents	updated_at	timestamp with time zone	NO
9	agents	deleted_at	timestamp with time zone	YES
10	calls	id	uuid	NO
11	calls	user_id	uuid	NO
12	calls	agent_id	uuid	NO
13	calls	phone_number_id	uuid	YES
14	calls	vapi_call_id	text	NO
15	calls	status	USER-DEFINED	NO
16	calls	direction	USER-DEFINED	NO
17	calls	duration_sec	integer	YES
18	calls	recipient	text	YES
19	calls	from_number	text	YES
20	calls	recording_url	text	YES
21	calls	transcript_id	uuid	YES
22	calls	raw_payload	jsonb	YES
23	calls	started_at	timestamp with time zone	YES
24	calls	ended_at	timestamp with time zone	YES
25	calls	created_at	timestamp with time zone	NO
26	calls	updated_at	timestamp with time zone	NO
27	files	id	uuid	NO
28	files	user_id	uuid	NO
29	files	agent_id	uuid	YES
30	files	storage_key	text	NO
31	files	original_name	text	YES
32	files	mime_type	text	YES
33	files	size_bytes	bigint	YES
34	files	created_at	timestamp with time zone	NO
35	phone_numbers	id	uuid	NO
36	phone_numbers	user_id	uuid	NO
37	phone_numbers	agent_id	uuid	YES
38	phone_numbers	e164_number	character varying	NO
39	phone_numbers	telnyx_number_id	text	NO
40	phone_numbers	vapi_number_id	text	YES
41	phone_numbers	label	text	YES
42	phone_numbers	is_active	boolean	NO
43	phone_numbers	created_at	timestamp with time zone	NO
44	phone_numbers	updated_at	timestamp with time zone	NO
45	transcripts	id	uuid	NO
46	transcripts	call_id	uuid	NO
47	transcripts	text	text	NO
48	transcripts	summary	text	YES
49	transcripts	metadata	jsonb	YES
50	transcripts	created_at	timestamp with time zone	NO
51	usage_events	id	uuid	NO
52	usage_events	user_id	uuid	NO
53	usage_events	agent_id	uuid	YES
54	usage_events	call_id	uuid	YES
55	usage_events	source	text	NO
56	usage_events	metric	text	NO
57	usage_events	quantity	numeric	NO
58	usage_events	unit_cost	numeric	YES
59	usage_events	currency	text	NO
60	usage_events	occurred_at	timestamp with time zone	NO
61	users	id	uuid	NO
62	users	clerk_id	character varying	NO
63	users	email	character varying	NO
64	users	name	text	YES
65	users	created_at	timestamp with time zone	NO
66	users	updated_at	timestamp with time zone	NO
67	users	deleted_at	timestamp with time zone	YES