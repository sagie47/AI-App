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