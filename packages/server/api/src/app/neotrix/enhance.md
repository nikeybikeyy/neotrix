╔══════════════════════════════════════════════════════════════════════════════╗
║          NEOTRIX — FULL MVP IMPLEMENTATION PROMPT FOR ANTIGRAVITY           ║
║          AI Agent Factory · Runtime Engine · Marketplace Platform           ║
║          VERSION: ELITE-1.0 | CLASSIFICATION: PRODUCTION-GRADE SPEC        ║
╚══════════════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 0 — ABSOLUTE RULES (READ BEFORE ANYTHING ELSE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

These rules govern EVERY file, function, and decision in this build.
Violating any rule invalidates the output.

[R-01] REAL CODE ONLY — No pseudocode. No TODO comments. No placeholder
       functions. Every function must have a complete, working body.

[R-02] MODULAR FILES — No file exceeds 300 lines. Split by responsibility.
       One concern per file. No barrel files that re-export everything.

[R-03] NO DEAD CODE — Every import must be used. Every exported function
       must be called somewhere. Zero unused variables.

[R-04] WORKING END-TO-END — Each feature must complete a full user journey:
       UI triggers → API route → DB operation → response → UI update.

[R-05] NO ASSUMPTIONS — If a value is needed, it is either defined in this
       spec, computed from data, or fetched from the database. Never hardcode
       IDs, user values, or environment-specific strings in logic.

[R-06] SECURITY BY DEFAULT — API keys are always encrypted at rest (AES-256).
       Every protected route validates the session JWT before any logic runs.
       No sensitive data is ever returned to the client in plain text.

[R-07] ERROR HANDLING — Every async operation is wrapped in try/catch with
       typed error responses. No unhandled promise rejections. No silent fails.

[R-08] TYPE SAFETY — Use TypeScript everywhere on the frontend and backend.
       Define explicit types/interfaces. No `any` types.

[R-09] STATE MACHINE — Agent lifecycle transitions are enforced at the DB
       level AND in the API layer. Invalid transitions return 409 Conflict.

[R-10] FEATURE FLAGS — Billing is mock-only using a boolean `plan` field.
       Pro features check `user.plan === 'pro'` before execution, server-side.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 1 — PLATFORM DEFINITION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PRODUCT NAME: Neotrix
TAGLINE: Build, Deploy & Monetize AI Agents as Standalone Digital Employees.

Neotrix is an AI Agent Factory + Runtime + Marketplace.

Core value proposition:
  - Users describe what they want an AI agent to do in plain English.
  - Neotrix generates a fully configured agent (prompt, tools, memory, ACL).
  - The agent gets its own isolated page, chat interface, and dashboard.
  - The user injects their own LLM API key to power the agent's runtime.
  - Agents can be shared, published to a marketplace, or kept private.
  - Each agent behaves like a deployable digital employee.

What Neotrix is NOT:
  - Not a chatbot wrapper (agents have isolated memory, tools, and identity)
  - Not a no-code toy (full runtime with state machines and tool execution)
  - Not a hosted LLM provider (users supply their own API keys)


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 2 — SYSTEM ARCHITECTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TEXT-BASED ARCHITECTURE DIAGRAM:

┌────────────────────────────────────────────────────────────────────────┐
│                         NEOTRIX PLATFORM                               │
│                                                                        │
│  ┌──────────────────┐        ┌──────────────────────────────────────┐  │
│  │   Next.js App    │◄──────►│         API Layer (Next.js)          │  │
│  │   (App Router)   │        │     /api/agents /api/chat /api/user  │  │
│  │                  │        └──────────────┬───────────────────────┘  │
│  │  Pages:          │                       │                          │
│  │  / (landing)     │        ┌──────────────▼───────────────────────┐  │
│  │  /dashboard      │        │         Service Layer                 │  │
│  │  /agents/new     │        │  AgentService | ChatService           │  │
│  │  /agents/[id]    │        │  AuthService  | KeyService            │  │
│  │  /agents/[id]/   │        │  MarketService| BillingService        │  │
│  │    chat          │        └──────────────┬───────────────────────┘  │
│  │  /marketplace    │                       │                          │
│  │  /settings       │        ┌──────────────▼───────────────────────┐  │
│  └──────────────────┘        │       Data Layer                      │  │
│                              │  PostgreSQL (primary DB)              │  │
│  ┌──────────────────┐        │  Encrypted Key Store (AES-256)        │  │
│  │  Agent Runtime   │        └──────────────────────────────────────┘  │
│  │                  │                                                   │
│  │  INPUT           │        ┌──────────────────────────────────────┐  │
│  │    ↓             │        │       External Services               │  │
│  │  CONTEXT LOAD    │◄──────►│  OpenRouter (LLM routing)            │  │
│  │    ↓             │        │  User-provided API keys              │  │
│  │  LLM CALL        │        └──────────────────────────────────────┘  │
│  │    ↓             │                                                   │
│  │  TOOL EXEC       │                                                   │
│  │    ↓             │                                                   │
│  │  RESPONSE        │                                                   │
│  └──────────────────┘                                                   │
└────────────────────────────────────────────────────────────────────────┘

RUNTIME EXECUTION LOOP (per chat message):

  1. Validate session → resolve user identity
  2. Load agent config (prompt, tools, model, version)
  3. Check API key exists for user → block if missing
  4. Load session message history (last N messages)
  5. Build system prompt (agent prompt + tool definitions + memory context)
  6. Call LLM via OpenRouter with user's API key
  7. Parse response → detect tool call OR text response
  8. If tool call → validate tool → execute → inject result → re-loop (max 5 steps)
  9. If text → save to message history → return to client
  10. Log execution: timestamp, tokens used, tool calls, duration, status


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 3 — TECH STACK (LOCKED)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Frontend:      Next.js 14+ (App Router, TypeScript, Server Components)
Styling:       Tailwind CSS + shadcn/ui components
Backend:       Next.js API Routes (TypeScript) — no separate FastAPI
Database:      PostgreSQL via Prisma ORM
Auth:          NextAuth.js v5 (JWT strategy, credentials + OAuth optional)
Encryption:    Node.js `crypto` module (AES-256-GCM) for API key storage
AI Gateway:    OpenRouter API (user-provided API key injected at runtime)
Agent Logic:   Custom lightweight orchestrator (NO LangChain — too heavy)
State Mgmt:    Zustand (client-side) + React Server Components (server)
Email:         Resend (for auth flows only)

DEPENDENCIES TO INSTALL:
  next, react, react-dom, typescript
  @prisma/client, prisma
  next-auth
  tailwindcss, @shadcn/ui
  zustand
  zod (validation)
  resend (optional, auth emails only)
  openai (OpenAI-compatible SDK — works with OpenRouter)


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 4 — FOLDER STRUCTURE (COMPLETE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

neotrix/
├── prisma/
│   ├── schema.prisma                  # Full DB schema (defined in Section 5)
│   └── migrations/                    # Auto-generated by Prisma migrate
│
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   │
│   │   ├── (platform)/                # Protected layout group
│   │   │   ├── layout.tsx             # Auth guard — redirects if no session
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx           # User's agent list + stats
│   │   │   ├── agents/
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx       # Agent Builder UI
│   │   │   │   └── [agentId]/
│   │   │   │       ├── page.tsx       # Agent Dashboard (profile/CV)
│   │   │   │       ├── chat/
│   │   │   │       │   └── page.tsx   # Agent Chat Interface
│   │   │   │       └── settings/
│   │   │   │           └── page.tsx   # Agent Settings (tools, ACL, keys)
│   │   │   ├── marketplace/
│   │   │   │   ├── page.tsx           # Browse published agents
│   │   │   │   └── [agentId]/
│   │   │   │       └── page.tsx       # Public agent listing page
│   │   │   └── settings/
│   │   │       └── page.tsx           # User settings (API keys, plan)
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts       # NextAuth handler
│   │   │   ├── agents/
│   │   │   │   ├── route.ts           # GET (list), POST (create)
│   │   │   │   ├── generate/
│   │   │   │   │   └── route.ts       # POST — AI agent builder
│   │   │   │   └── [agentId]/
│   │   │   │       ├── route.ts       # GET, PATCH, DELETE agent
│   │   │   │       ├── deploy/
│   │   │   │       │   └── route.ts   # POST — deploy agent
│   │   │   │       ├── publish/
│   │   │   │       │   └── route.ts   # POST — publish to marketplace
│   │   │   │       ├── access/
│   │   │   │       │   └── route.ts   # POST/DELETE — manage ACL
│   │   │   │       └── tools/
│   │   │   │           └── route.ts   # GET, POST, DELETE agent tools
│   │   │   ├── chat/
│   │   │   │   └── [agentId]/
│   │   │   │       ├── route.ts       # GET (history), DELETE (clear)
│   │   │   │       └── send/
│   │   │   │           └── route.ts   # POST — send message, get response
│   │   │   ├── keys/
│   │   │   │   └── route.ts           # GET, POST, DELETE API keys
│   │   │   ├── marketplace/
│   │   │   │   ├── route.ts           # GET — list published agents
│   │   │   │   └── [agentId]/
│   │   │   │       ├── route.ts       # GET — public agent info
│   │   │   │       └── request/
│   │   │   │           └── route.ts   # POST — request access
│   │   │   ├── user/
│   │   │   │   └── route.ts           # GET profile, PATCH plan (mock)
│   │   │   └── logs/
│   │   │       └── [agentId]/
│   │   │           └── route.ts       # GET — agent execution logs
│   │   │
│   │   ├── layout.tsx                 # Root layout
│   │   └── globals.css
│   │
│   ├── lib/
│   │   ├── auth.ts                    # NextAuth config + session helpers
│   │   ├── db.ts                      # Prisma client singleton
│   │   ├── crypto.ts                  # AES-256-GCM encrypt/decrypt
│   │   ├── openrouter.ts              # OpenRouter API client factory
│   │   └── validators/
│   │       ├── agent.ts               # Zod schemas for agent endpoints
│   │       ├── chat.ts                # Zod schemas for chat endpoints
│   │       └── user.ts                # Zod schemas for user endpoints
│   │
│   ├── services/
│   │   ├── agent.service.ts           # Agent CRUD + state transitions
│   │   ├── builder.service.ts         # AI-powered agent generation
│   │   ├── chat.service.ts            # Message handling + history
│   │   ├── runtime.service.ts         # Core execution loop
│   │   ├── tool.service.ts            # Tool registry + execution
│   │   ├── key.service.ts             # API key encrypt/store/inject
│   │   ├── access.service.ts          # ACL resolution + permission check
│   │   ├── marketplace.service.ts     # Publish + access request logic
│   │   └── log.service.ts             # Execution log writes + reads
│   │
│   ├── tools/
│   │   ├── registry.ts                # Tool registry (maps name → handler)
│   │   ├── definitions.ts             # All tool schemas (name, description, params)
│   │   └── handlers/
│   │       ├── web-search.tool.ts     # fetch_web_data tool
│   │       ├── generate-text.tool.ts  # generate_text tool
│   │       └── fetch-url.tool.ts      # fetch_url tool
│   │
│   ├── components/
│   │   ├── ui/                        # shadcn/ui base components (auto-generated)
│   │   ├── agent/
│   │   │   ├── AgentCard.tsx          # Card used in dashboard + marketplace
│   │   │   ├── AgentDashboard.tsx     # Full profile view component
│   │   │   ├── AgentStatusBadge.tsx   # Visual lifecycle state badge
│   │   │   └── AgentToolList.tsx      # Renders agent's registered tools
│   │   ├── chat/
│   │   │   ├── ChatWindow.tsx         # Full chat UI container
│   │   │   ├── MessageBubble.tsx      # Single message (user or agent)
│   │   │   └── ChatInput.tsx          # Input + send button
│   │   ├── builder/
│   │   │   ├── BuilderForm.tsx        # Natural language input form
│   │   │   └── BuilderPreview.tsx     # Generated config preview + edit
│   │   ├── settings/
│   │   │   ├── ApiKeyForm.tsx         # Add/remove LLM API keys
│   │   │   └── AccessControl.tsx      # Manage ACL for an agent
│   │   └── layout/
│   │       ├── Sidebar.tsx
│   │       ├── TopNav.tsx
│   │       └── AuthGuard.tsx          # Wraps protected pages
│   │
│   └── types/
│       ├── agent.types.ts             # Agent, AgentStatus, AgentConfig
│       ├── chat.types.ts              # Message, Session, ChatResponse
│       ├── tool.types.ts              # Tool, ToolCall, ToolResult
│       └── user.types.ts             # User, Plan, ApiKey
│
├── .env.local                         # Listed in Section 6
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json

NOTE :::::: DONT MAKE THE SAME ARCHIITCHER AS THIS ITS JUST ENHANCING THAT MAKE YOU UNDERSTAND THE PROJECT BETTER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 5 — DATABASE SCHEMA (PRISMA)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Implement this schema EXACTLY in prisma/schema.prisma:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── USER ───────────────────────────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  passwordHash  String?
  plan          Plan      @default(FREE)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  agents        Agent[]
  apiKeys       ApiKey[]
  accessGrants  AgentAccess[]  @relation("GrantedUser")
  accessRequests AccessRequest[]
  messages      Message[]
}

enum Plan {
  FREE
  PRO
}

// ─── API KEYS ────────────────────────────────────────────────────────────────

model ApiKey {
  id           String   @id @default(cuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  provider     String   // "openrouter" | "openai" | "custom"
  label        String   // Human-readable name
  encryptedKey String   // AES-256-GCM encrypted value
  iv           String   // Initialization vector for decryption
  createdAt    DateTime @default(now())

  @@unique([userId, provider])
}

// ─── AGENT ───────────────────────────────────────────────────────────────────

model Agent {
  id            String      @id @default(cuid())
  slug          String      @unique // URL-safe public identifier
  ownerId       String
  owner         User        @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  name          String
  description   String
  systemPrompt  String      @db.Text
  model         String      @default("openai/gpt-4o-mini") // OpenRouter model ID
  status        AgentStatus @default(DRAFT)
  isPublished   Boolean     @default(false)
  version       Int         @default(1)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  tools         AgentTool[]
  access        AgentAccess[]
  accessRequests AccessRequest[]
  sessions      ChatSession[]
  logs          ExecutionLog[]
}

enum AgentStatus {
  DRAFT
  CONFIGURED
  DEPLOYED
  ACTIVE
  PAUSED
  ARCHIVED
}

// ─── AGENT TOOLS ─────────────────────────────────────────────────────────────

model AgentTool {
  id        String  @id @default(cuid())
  agentId   String
  agent     Agent   @relation(fields: [agentId], references: [id], onDelete: Cascade)
  toolName  String  // Must match key in tool registry
  isPro     Boolean @default(false) // Pro-only tools

  @@unique([agentId, toolName])
}

// ─── ACCESS CONTROL ──────────────────────────────────────────────────────────

model AgentAccess {
  id          String     @id @default(cuid())
  agentId     String
  agent       Agent      @relation(fields: [agentId], references: [id], onDelete: Cascade)
  userId      String
  user        User       @relation("GrantedUser", fields: [userId], references: [id], onDelete: Cascade)
  role        AccessRole @default(VIEWER)
  grantedAt   DateTime   @default(now())

  @@unique([agentId, userId])
}

enum AccessRole {
  VIEWER   // can view dashboard only
  CHATTER  // can view + chat
  EDITOR   // can view + chat + edit config
}

model AccessRequest {
  id        String              @id @default(cuid())
  agentId   String
  agent     Agent               @relation(fields: [agentId], references: [id], onDelete: Cascade)
  userId    String
  user      User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  status    AccessRequestStatus @default(PENDING)
  createdAt DateTime            @default(now())

  @@unique([agentId, userId])
}

enum AccessRequestStatus {
  PENDING
  APPROVED
  REJECTED
}

// ─── CHAT ────────────────────────────────────────────────────────────────────

model ChatSession {
  id        String    @id @default(cuid())
  agentId   String
  agent     Agent     @relation(fields: [agentId], references: [id], onDelete: Cascade)
  userId    String
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  messages  Message[]

  @@unique([agentId, userId]) // One active session per user per agent
}

model Message {
  id        String      @id @default(cuid())
  sessionId String
  session   ChatSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  userId    String
  user      User        @relation(fields: [userId], references: [id])
  role      MessageRole
  content   String      @db.Text
  toolCalls Json?       // Stores tool call metadata if any
  createdAt DateTime    @default(now())
}

enum MessageRole {
  USER
  ASSISTANT
  TOOL
}

// ─── EXECUTION LOGS ──────────────────────────────────────────────────────────

model ExecutionLog {
  id           String   @id @default(cuid())
  agentId      String
  agent        Agent    @relation(fields: [agentId], references: [id], onDelete: Cascade)
  userId       String
  sessionId    String?
  event        String   // "chat", "tool_call", "error", "deploy"
  details      Json     // Flexible payload: tokens, tool name, error msg, etc.
  durationMs   Int?
  createdAt    DateTime @default(now())
}
```


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 6 — ENVIRONMENT VARIABLES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Create .env.local with these keys:

DATABASE_URL=postgresql://user:password@localhost:5432/neotrix
NEXTAUTH_SECRET=<generate-with: openssl rand -base64 32>
NEXTAUTH_URL=http://localhost:3000
ENCRYPTION_KEY=<generate-with: openssl rand -hex 32>   # 64 hex chars = 32 bytes

# OpenRouter (used by agent runtime — users provide their own keys)
# This is optional platform key for agent generation only:
OPENROUTER_PLATFORM_KEY=<your-key-for-agent-builder-only>

NEXT_PUBLIC_APP_URL=http://localhost:3000


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 7 — API ROUTES (COMPLETE SPECIFICATION)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Every route must:
  1. Call `getServerSession()` first — return 401 if no session
  2. Validate request body with Zod before touching the DB
  3. Return typed JSON responses: `{ data: T }` or `{ error: string }`
  4. Use HTTP status codes correctly (200, 201, 400, 401, 403, 404, 409, 500)

──────────────────────────────────────────────────────────────────────────────
AUTH ROUTES
──────────────────────────────────────────────────────────────────────────────

POST /api/auth/[...nextauth]
  Handler: NextAuth with CredentialsProvider
  Logic: Hash password with bcrypt, compare on login
  Returns: JWT session token via cookie

──────────────────────────────────────────────────────────────────────────────
AGENT ROUTES
──────────────────────────────────────────────────────────────────────────────

GET /api/agents
  Auth: Required
  Returns: All agents owned by session user (with tool count, status, slug)

POST /api/agents
  Auth: Required
  Body: { name, description, systemPrompt, model }
  Validation: name (min 3), description (min 10), systemPrompt (min 20)
  Logic:
    - Check free plan agent limit: FREE = max 3 agents, PRO = unlimited
    - Generate unique slug from name (lowercase, hyphenated, +random suffix)
    - Create agent with status: DRAFT
  Returns: Created agent object

POST /api/agents/generate
  Auth: Required
  Body: { description: string }
  Validation: description (min 20 chars, max 1000 chars)
  Logic:
    - Use OPENROUTER_PLATFORM_KEY to call LLM
    - System prompt instructs LLM to return JSON: { name, description,
      systemPrompt, suggestedTools: string[], model }
    - Parse and validate LLM response
    - Do NOT save to DB — return config for user review
  Returns: { name, description, systemPrompt, suggestedTools, model }

GET /api/agents/[agentId]
  Auth: Required
  Logic:
    - Fetch agent
    - Resolve caller permission via access.service.ts
    - If no permission and not owner → return 403
  Returns: Full agent object with tools and access list (role-filtered)

PATCH /api/agents/[agentId]
  Auth: Required (owner or editor only)
  Body: Partial<{ name, description, systemPrompt, model, status }>
  Logic:
    - Validate permission: must be owner or EDITOR role
    - If status field included, enforce state machine:

      Valid transitions:
        DRAFT → CONFIGURED (requires systemPrompt + at least 1 tool)
        CONFIGURED → DEPLOYED
        DEPLOYED → ACTIVE
        ACTIVE → PAUSED
        PAUSED → ACTIVE
        PAUSED → ARCHIVED
        DEPLOYED → ARCHIVED
      All other transitions → return 409 Conflict with message

    - Increment version if systemPrompt or tools changed
  Returns: Updated agent object

DELETE /api/agents/[agentId]
  Auth: Required (owner only)
  Logic: Cascade delete (Prisma handles via schema relations)
  Returns: { success: true }

POST /api/agents/[agentId]/deploy
  Auth: Required (owner only)
  Logic:
    - Verify agent status is CONFIGURED
    - Verify user has an LLM API key stored
    - Transition status to DEPLOYED
    - Log event "deploy" to ExecutionLog
  Returns: Updated agent

POST /api/agents/[agentId]/publish
  Auth: Required (owner only)
  Logic:
    - Agent must be in DEPLOYED or ACTIVE status
    - Set isPublished = true
  Returns: Updated agent

POST /api/agents/[agentId]/access
  Auth: Required (owner only)
  Body: { userId: string, role: "VIEWER" | "CHATTER" | "EDITOR" }
  Logic:
    - Upsert AgentAccess record
  Returns: Created/updated access record

DELETE /api/agents/[agentId]/access
  Auth: Required (owner only)
  Body: { userId: string }
  Logic: Delete AgentAccess record
  Returns: { success: true }

GET /api/agents/[agentId]/tools
  Auth: Required (owner or editor)
  Returns: List of registered tools for agent

POST /api/agents/[agentId]/tools
  Auth: Required (owner or editor)
  Body: { toolName: string }
  Logic:
    - Verify toolName exists in tool registry
    - If tool.isPro === true, verify user.plan === 'PRO'
    - If FREE plan attempting pro tool → return 403 with upgrade message
    - Create AgentTool record
    - If agent was DEPLOYED or ACTIVE, transition back to CONFIGURED
      (forces re-deploy so changes take effect)
  Returns: Created AgentTool

DELETE /api/agents/[agentId]/tools
  Auth: Required (owner or editor)
  Body: { toolName: string }
  Logic: Delete AgentTool record
  Returns: { success: true }

──────────────────────────────────────────────────────────────────────────────
CHAT ROUTES
──────────────────────────────────────────────────────────────────────────────

GET /api/chat/[agentId]
  Auth: Required
  Logic:
    - Verify caller has CHATTER or OWNER access
    - Fetch or create ChatSession for (agentId, userId)
    - Return last 50 messages
  Returns: { sessionId, messages: Message[] }

POST /api/chat/[agentId]/send
  Auth: Required
  Body: { content: string, sessionId: string }
  Validation: content (min 1 char, max 4000 chars)
  Logic: (see Section 9 for full runtime detail)
    1. Verify CHATTER or OWNER access
    2. Verify agent status is DEPLOYED or ACTIVE
    3. Check user API key exists → 402 if missing with clear message:
       "You must add an LLM API key in Settings before chatting."
    4. Save user message to DB
    5. Execute runtime.service.ts execution loop
    6. Save assistant response to DB
    7. Log execution to ExecutionLog
    8. Return assistant message
  Returns: { message: Message, sessionId: string }

DELETE /api/chat/[agentId]
  Auth: Required (owner only)
  Logic: Delete all messages in session (not the session itself)
  Returns: { success: true }

──────────────────────────────────────────────────────────────────────────────
API KEY ROUTES
──────────────────────────────────────────────────────────────────────────────

GET /api/keys
  Auth: Required
  Returns: List of user's API keys (provider + label only, NEVER the key)

POST /api/keys
  Auth: Required
  Body: { provider: string, label: string, key: string }
  Logic:
    - Encrypt key with AES-256-GCM using ENCRYPTION_KEY from env
    - Store encryptedKey + iv
    - Upsert by (userId, provider)
  Returns: { id, provider, label, createdAt } — no key value

DELETE /api/keys
  Auth: Required
  Body: { provider: string }
  Logic: Delete matching ApiKey record
  Returns: { success: true }

──────────────────────────────────────────────────────────────────────────────
MARKETPLACE ROUTES
──────────────────────────────────────────────────────────────────────────────

GET /api/marketplace
  Auth: Required
  Query: ?search=string&page=number
  Logic: Return published agents (isPublished=true), paginated (20/page)
         Include: name, description, slug, owner name, tool count
         Exclude: systemPrompt, access lists, owner email
  Returns: { agents: PublicAgent[], total: number, page: number }

GET /api/marketplace/[agentId]
  Auth: Required
  Logic: Return public info for single published agent
  Returns: PublicAgent object

POST /api/marketplace/[agentId]/request
  Auth: Required
  Logic:
    - Verify agent is published
    - Upsert AccessRequest record (status: PENDING)
  Returns: { success: true, status: "PENDING" }

──────────────────────────────────────────────────────────────────────────────
USER ROUTES
──────────────────────────────────────────────────────────────────────────────

GET /api/user
  Auth: Required
  Returns: { id, email, name, plan, createdAt }

PATCH /api/user
  Auth: Required
  Body: { plan?: "FREE" | "PRO" }
  Logic: Update plan (mock — no payment)
  Returns: Updated user object

GET /api/logs/[agentId]
  Auth: Required (owner only)
  Query: ?limit=50&offset=0
  Returns: ExecutionLog[] for agent, newest first


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 8 — SERVICE LAYER IMPLEMENTATIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

──────────────────────────────────────────────────────────────────────────────
src/lib/crypto.ts
──────────────────────────────────────────────────────────────────────────────

Implement two exported functions:

  encrypt(plaintext: string): { encryptedKey: string; iv: string }
  decrypt(encryptedKey: string, iv: string): string

Use Node.js built-in `crypto`:
  - Algorithm: aes-256-gcm
  - Key: Buffer.from(process.env.ENCRYPTION_KEY!, 'hex') — 32 bytes
  - IV: crypto.randomBytes(16) — new per encryption
  - Auth tag: append to encrypted output, strip on decrypt
  - All values stored as hex strings

──────────────────────────────────────────────────────────────────────────────
src/services/key.service.ts
──────────────────────────────────────────────────────────────────────────────

Exports:
  saveKey(userId, provider, label, rawKey): Promise<ApiKey>
    - Calls encrypt(rawKey)
    - Upserts to DB

  getDecryptedKey(userId, provider): Promise<string | null>
    - Fetches from DB
    - If not found, returns null
    - Calls decrypt(encryptedKey, iv) and returns raw key

  listKeys(userId): Promise<SafeApiKey[]>
    - Returns keys WITHOUT decrypted values
    - SafeApiKey = { id, provider, label, createdAt }

  deleteKey(userId, provider): Promise<void>

──────────────────────────────────────────────────────────────────────────────
src/services/access.service.ts
──────────────────────────────────────────────────────────────────────────────

Exports:
  resolvePermission(userId, agentId):
    Promise<'OWNER' | 'EDITOR' | 'CHATTER' | 'VIEWER' | null>
    - Fetch agent → if agent.ownerId === userId → return 'OWNER'
    - Fetch AgentAccess record for (agentId, userId) → return role
    - If agent.isPublished → return 'VIEWER' for any authenticated user
    - Otherwise return null (no access)

  assertPermission(userId, agentId, required: AccessRole | 'OWNER'):
    Promise<void>
    - Calls resolvePermission
    - Throws 403 Error if resolved permission is insufficient

  PERMISSION HIERARCHY (highest to lowest):
    OWNER > EDITOR > CHATTER > VIEWER

──────────────────────────────────────────────────────────────────────────────
src/services/builder.service.ts
──────────────────────────────────────────────────────────────────────────────

Exports:
  generateAgentConfig(description: string): Promise<GeneratedAgentConfig>

  Where GeneratedAgentConfig = {
    name: string
    description: string
    systemPrompt: string
    suggestedTools: string[]  // Must match keys in tool registry
    model: string
  }

  Logic:
    - Build system prompt instructing LLM to return ONLY valid JSON
    - Call OpenRouter using OPENROUTER_PLATFORM_KEY
    - Parse JSON response safely (try/catch)
    - Validate suggestedTools against TOOL_REGISTRY keys
    - Remove any suggested tools not in registry
    - Return validated config

  System prompt for builder LLM call:
  "You are an AI agent configuration generator. Given a description of an AI
   agent, return ONLY a valid JSON object with these exact fields:
   { name, description, systemPrompt, suggestedTools, model }.
   suggestedTools must only include values from this list: [TOOL_NAMES].
   model must be a valid OpenRouter model ID. Return no explanation, only JSON."

──────────────────────────────────────────────────────────────────────────────
src/services/runtime.service.ts — THE CORE ENGINE
──────────────────────────────────────────────────────────────────────────────

This is the most critical service. Implement it completely.

Exports:
  executeChat(params: {
    agent: Agent & { tools: AgentTool[] }
    userMessage: string
    sessionId: string
    messageHistory: Message[]
    userApiKey: string
  }): Promise<{ content: string; toolCallsMade: ToolCall[] }>

  Full execution loop:

  STEP 1 — Build message array:
    [
      { role: 'system', content: agent.systemPrompt },
      ...messageHistory.slice(-20).map(m => ({
        role: m.role.toLowerCase(),
        content: m.content
      })),
      { role: 'user', content: userMessage }
    ]

  STEP 2 — Build tool definitions:
    For each tool in agent.tools:
      Fetch tool definition from TOOL_REGISTRY
      Add to tools array in OpenAI function-calling format

  STEP 3 — Initialize OpenAI client with user's API key:
    const client = new OpenAI({
      apiKey: userApiKey,
      baseURL: 'https://openrouter.ai/api/v1'
    })

  STEP 4 — Agentic loop (max 5 iterations to prevent infinite loops):
    let stepCount = 0
    let toolCallsMade: ToolCall[] = []

    while (stepCount < 5) {
      stepCount++
      
      const response = await client.chat.completions.create({
        model: agent.model,
        messages: currentMessages,
        tools: toolDefinitions.length > 0 ? toolDefinitions : undefined,
        tool_choice: toolDefinitions.length > 0 ? 'auto' : undefined
      })

      const choice = response.choices[0]

      if (choice.finish_reason === 'tool_calls') {
        // Process each tool call
        for (const toolCall of choice.message.tool_calls) {
          const result = await tool.service.executeTool(
            toolCall.function.name,
            JSON.parse(toolCall.function.arguments)
          )
          toolCallsMade.push({ name: toolCall.function.name, result })

          // Append tool call + result to messages
          currentMessages.push(choice.message)
          currentMessages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result)
          })
        }
        continue  // Next iteration
      }

      if (choice.finish_reason === 'stop') {
        return {
          content: choice.message.content,
          toolCallsMade
        }
      }

      // Any other finish_reason is unexpected
      throw new Error(`Unexpected finish_reason: ${choice.finish_reason}`)
    }

    // Max steps hit
    return {
      content: "I've reached the maximum number of reasoning steps. Please try a simpler request.",
      toolCallsMade
    }

  Error handling:
    - If OpenRouter returns 401 → throw Error("Invalid API key")
    - If OpenRouter returns 429 → throw Error("Rate limit exceeded")
    - If OpenRouter returns 500+ → throw Error("LLM provider error")
    - All errors are caught in the API route and logged to ExecutionLog

──────────────────────────────────────────────────────────────────────────────
src/services/log.service.ts
──────────────────────────────────────────────────────────────────────────────

Exports:
  log(params: {
    agentId: string
    userId: string
    sessionId?: string
    event: string
    details: Record<string, unknown>
    durationMs?: number
  }): Promise<void>
    - Writes to ExecutionLog
    - Never throws — wrap in try/catch, console.error on fail

  getLogs(agentId: string, limit: number, offset: number): Promise<ExecutionLog[]>
    - Returns logs newest-first


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 9 — TOOL SYSTEM (COMPLETE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

──────────────────────────────────────────────────────────────────────────────
src/tools/definitions.ts
──────────────────────────────────────────────────────────────────────────────

Export TOOL_DEFINITIONS as a Record<string, ToolDefinition>:

interface ToolDefinition {
  name: string
  description: string
  isPro: boolean
  openAISchema: {                          // OpenAI function-calling format
    type: 'function'
    function: {
      name: string
      description: string
      parameters: {
        type: 'object'
        properties: Record<string, unknown>
        required: string[]
      }
    }
  }
}

Implement these tools:

"generate_text": {
  isPro: false,
  description: "Generate a piece of text content given a topic and instructions",
  parameters: { topic: string, instructions: string }
}

"fetch_url": {
  isPro: false,
  description: "Fetch the text content of a webpage URL",
  parameters: { url: string }
}

"summarize": {
  isPro: false,
  description: "Summarize a block of text into bullet points",
  parameters: { text: string }
}

"web_search": {
  isPro: true,
  description: "Search the web for current information on a query",
  parameters: { query: string }
}

"generate_file": {
  isPro: true,
  description: "Generate a text file with given content",
  parameters: { filename: string, content: string, format: string }
}

──────────────────────────────────────────────────────────────────────────────
src/tools/registry.ts
──────────────────────────────────────────────────────────────────────────────

Export TOOL_REGISTRY as a Record<string, ToolHandler>:

type ToolHandler = (params: Record<string, unknown>) => Promise<unknown>

Map each tool name to its handler from /tools/handlers/

Export helper:
  getToolDefinitions(toolNames: string[]): OpenAI tool schemas[]

──────────────────────────────────────────────────────────────────────────────
src/services/tool.service.ts
──────────────────────────────────────────────────────────────────────────────

Exports:
  executeTool(toolName: string, params: Record<string, unknown>): Promise<unknown>
    - Look up handler in TOOL_REGISTRY
    - If not found → throw Error(`Unknown tool: ${toolName}`)
    - Execute handler with params
    - Return result

──────────────────────────────────────────────────────────────────────────────
Tool Handlers — Implement in /tools/handlers/
──────────────────────────────────────────────────────────────────────────────

generate-text.tool.ts:
  - Call OpenAI completion with the topic and instructions as prompt
  - Use OPENROUTER_PLATFORM_KEY (platform key, not user's)
  - Return generated text string

fetch-url.tool.ts:
  - Validate URL format
  - Use native fetch() to GET the URL
  - Strip HTML tags (simple regex or innerHTML parsing)
  - Return first 3000 chars of text content

summarize.tool.ts:
  - Take text param
  - Return text.split('. ').slice(0, 5).join('. ') as MVP implementation
    (or call LLM for real summary — either is acceptable)

web-search.tool.ts (PRO):
  - Return mock data: [{ title: string, url: string, snippet: string }]
  - Comment: "Replace with real search API integration for production"

generate-file.tool.ts (PRO):
  - Return { filename, content, format, generatedAt: ISO timestamp }
  - Comment: "For production: upload to cloud storage and return download URL"


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 10 — UI PAGES (COMPLETE SPECIFICATION)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

All pages under (platform)/layout.tsx must:
  - Call getServerSession() server-side
  - Redirect to /login if no session

──────────────────────────────────────────────────────────────────────────────
PAGE: /dashboard
──────────────────────────────────────────────────────────────────────────────
Purpose: User's home — list of owned agents + quick actions
Server Component: Fetch user's agents from DB server-side

Displays:
  - Welcome header with user name
  - "Create New Agent" button → /agents/new
  - Grid of AgentCard components for each owned agent
  - Each AgentCard shows: name, status badge, tool count, "Open" button
  - Empty state if no agents: illustration + CTA to create first agent
  - Plan badge (FREE / PRO) + upgrade link if FREE

──────────────────────────────────────────────────────────────────────────────
PAGE: /agents/new
──────────────────────────────────────────────────────────────────────────────
Purpose: AI-powered agent creation wizard

Two-step flow:
  STEP 1 — BuilderForm (Client Component):
    - Textarea: "Describe your agent" (min 20 chars)
    - Submit button: "Generate Agent"
    - Calls POST /api/agents/generate
    - Shows loading state while waiting

  STEP 2 — BuilderPreview (Client Component, shown after generation):
    - Editable fields: name, description, systemPrompt, model (dropdown)
    - Tool selector: checkboxes from TOOL_DEFINITIONS
      (Pro tools shown but disabled with lock icon for FREE users)
    - "Create Agent" button → calls POST /api/agents
    - On success: redirect to /agents/[id]/settings

──────────────────────────────────────────────────────────────────────────────
PAGE: /agents/[agentId]
──────────────────────────────────────────────────────────────────────────────
Purpose: Agent Dashboard — the agent's "profile / CV page"

Server Component: Fetch agent + verify permission server-side

Displays:
  - Agent name + description
  - AgentStatusBadge (DRAFT, DEPLOYED, ACTIVE, etc.)
  - Owner info (name)
  - Skills section: list of registered tools with icons
  - Performance stats: total messages, total tool calls, last active
    (computed from ExecutionLog entries)
  - Recent Activity: last 10 ExecutionLog entries
  - Action buttons (permission-gated):
    - OWNER: Edit Settings, Open Chat, Deploy/Pause, Publish
    - CHATTER: Open Chat
    - VIEWER: Request Access (if not published or no chat access)

  If agent not yet deployed → show deployment prompt card:
    "This agent hasn't been deployed yet. Add an API key and deploy to start."

──────────────────────────────────────────────────────────────────────────────
PAGE: /agents/[agentId]/chat
──────────────────────────────────────────────────────────────────────────────
Purpose: Real-time chat with the agent

Client Component (needs interactivity)

Displays:
  - Left sidebar (optional): session info, agent name, status
  - Main area: scrollable message list (ChatWindow)
    - Each message: role-colored bubble (user = right, agent = left)
    - Tool call indicator if toolCallsMade.length > 0
    - Timestamps
  - Bottom: ChatInput with textarea + send button

Behavior:
  - On mount: GET /api/chat/[agentId] → load history
  - On send: POST /api/chat/[agentId]/send
  - Show typing indicator while waiting for response
  - Auto-scroll to bottom on new message
  - If no API key: show persistent banner "Add API key to enable chat"
    with link to /settings
  - If agent not deployed: show banner with link to deploy

──────────────────────────────────────────────────────────────────────────────
PAGE: /agents/[agentId]/settings
──────────────────────────────────────────────────────────────────────────────
Purpose: Configure agent tools, permissions, and manage access

Tabs (Client Component with tab state):

  TAB 1 — General:
    - Edit name, description, systemPrompt, model
    - Save button → PATCH /api/agents/[agentId]
    - Delete agent button (with confirmation dialog)

  TAB 2 — Tools:
    - List all available tools from TOOL_DEFINITIONS
    - Toggle enabled/disabled per tool
    - Pro tools show lock icon + "Upgrade to Pro" tooltip for FREE users
    - Changes call POST/DELETE /api/agents/[agentId]/tools

  TAB 3 — Access Control:
    - Current access list: user email + role + remove button
    - Add user form: email input + role select + "Grant Access" button
    - POST /api/agents/[agentId]/access

  TAB 4 — Danger Zone:
    - Deploy button (if CONFIGURED) → POST /api/agents/[agentId]/deploy
    - Pause/Activate toggle (if DEPLOYED or ACTIVE)
    - Publish to marketplace toggle → POST /api/agents/[agentId]/publish
    - Archive button with confirmation

──────────────────────────────────────────────────────────────────────────────
PAGE: /marketplace
──────────────────────────────────────────────────────────────────────────────
Purpose: Browse published agents

Server Component with search params

Displays:
  - Search bar (client-side re-fetch on type, debounced 300ms)
  - Grid of AgentCard components (public view — no edit actions)
  - Pagination controls
  - Each card links to /marketplace/[agentId]

──────────────────────────────────────────────────────────────────────────────
PAGE: /marketplace/[agentId]
──────────────────────────────────────────────────────────────────────────────
Purpose: Public agent listing — like a product page

Displays:
  - Name, description, skills, owner
  - "Request Access" button → POST /api/marketplace/[agentId]/request
  - If already requested: show "Request Pending" state
  - If already has access: "Open Agent" link

──────────────────────────────────────────────────────────────────────────────
PAGE: /settings
──────────────────────────────────────────────────────────────────────────────
Purpose: User account settings — API keys + plan management

TAB 1 — API Keys:
  - List of saved keys (provider + label, masked value)
  - Add key form: provider select, label input, key input (password field)
  - Delete button per key
  - Warning if no LLM key: "Agents cannot run without an LLM API key."

TAB 2 — Plan:
  - Current plan badge (FREE / PRO)
  - Feature comparison table
  - "Upgrade to Pro" button → calls PATCH /api/user { plan: 'PRO' } (mock)
  - If already PRO: "Downgrade to Free" option


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 11 — AGENT STATE MACHINE (IMPLEMENTATION REFERENCE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Implement this as a pure function in src/services/agent.service.ts:

const VALID_TRANSITIONS: Record<AgentStatus, AgentStatus[]> = {
  DRAFT:      ['CONFIGURED'],
  CONFIGURED: ['DEPLOYED'],
  DEPLOYED:   ['ACTIVE', 'ARCHIVED'],
  ACTIVE:     ['PAUSED'],
  PAUSED:     ['ACTIVE', 'ARCHIVED'],
  ARCHIVED:   []
}

function assertValidTransition(from: AgentStatus, to: AgentStatus): void {
  const allowed = VALID_TRANSITIONS[from]
  if (!allowed.includes(to)) {
    throw new Error(
      `Invalid transition: ${from} → ${to}. Allowed: ${allowed.join(', ')}`
    )
  }
}

Pre-conditions for DRAFT → CONFIGURED:
  - agent.systemPrompt.length >= 20
  - agent has at least 1 registered tool

Pre-conditions for CONFIGURED → DEPLOYED:
  - User has at least one API key with provider = 'openrouter' or 'openai'


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 12 — SECURITY REQUIREMENTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[SEC-01] Every API route that modifies data MUST verify session before logic.

[SEC-02] API keys MUST be encrypted with AES-256-GCM before DB storage.
         The raw key must NEVER be stored. The ENCRYPTION_KEY lives only
         in environment variables, never in code.

[SEC-03] The decrypted API key is used ONLY inside runtime.service.ts
         during the execution loop. It is NEVER returned to the client.
         It is NEVER logged. It is NEVER serialized to JSON.

[SEC-04] Agent systemPrompt is NEVER returned to non-owner users.
         API responses must strip systemPrompt for VIEWER and CHATTER roles.

[SEC-05] User email addresses in access lists are NEVER returned to agents
         that other users can view. Use userId + display name only.

[SEC-06] Input validation with Zod on EVERY POST/PATCH body.
         Reject anything that doesn't match the schema — never trust client input.

[SEC-07] Rate-limit the /api/chat/[agentId]/send route:
         Max 20 requests per minute per user per agent.
         Return 429 with message if exceeded.
         (Implement with a simple in-memory Map<string, number[]> for MVP)

[SEC-08] Slug generation must include randomness to prevent enumeration:
         slug = `${slugify(name)}-${nanoid(6)}`
         Use the `slugify` and `nanoid` packages.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 13 — BILLING LOGIC (MOCK IMPLEMENTATION)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

All plan checks are server-side only. Never trust client-sent plan values.

FREE plan limits:
  - Max 3 agents total
  - Max 3 tools per agent
  - No Pro-marked tools
  - Cannot access marketplace listing (can view only)

PRO plan limits:
  - Unlimited agents
  - Unlimited tools per agent
  - All tools available
  - Can publish to marketplace

Implement as a helper in src/lib/billing.ts:

  function assertAgentLimit(userPlan: Plan, currentAgentCount: number): void
    - FREE + count >= 3 → throw Error('Free plan limit: 3 agents')

  function assertToolAllowed(userPlan: Plan, isPro: boolean): void
    - FREE + isPro === true → throw Error('Pro tool requires Pro plan')

  function assertToolLimit(userPlan: Plan, currentToolCount: number): void
    - FREE + count >= 3 → throw Error('Free plan limit: 3 tools per agent')

Upgrading plan: PATCH /api/user { plan: 'PRO' }
  - No payment processing
  - Directly update user.plan in DB
  - Return updated user


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 14 — STEP-BY-STEP BUILD ORDER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Follow this order exactly. Do not skip phases. Each phase must be working
before moving to the next.

PHASE 1 — PROJECT FOUNDATION
  1.1  Initialize Next.js project with TypeScript + App Router
  1.2  Install all dependencies (listed in Section 3)
  1.3  Configure Tailwind CSS + shadcn/ui base setup
  1.4  Create .env.local with all variables from Section 6
  1.5  Write prisma/schema.prisma exactly as in Section 5
  1.6  Run: npx prisma migrate dev --name init
  1.7  Create src/lib/db.ts (Prisma singleton)
  1.8  Create src/lib/crypto.ts (AES-256-GCM encrypt/decrypt)
  1.9  Create src/types/ — all four type files

PHASE 2 — AUTHENTICATION
  2.1  Configure NextAuth in src/lib/auth.ts with CredentialsProvider
  2.2  Create /api/auth/[...nextauth]/route.ts
  2.3  Build /login page with email + password form
  2.4  Build /register page
  2.5  Create (platform)/layout.tsx with server-side auth guard
  2.6  Test: register → login → redirect to dashboard → logout

PHASE 3 — API KEY SYSTEM
  3.1  Create src/services/key.service.ts
  3.2  Create /api/keys route (GET, POST, DELETE)
  3.3  Build /settings page — API Keys tab
  3.4  Test: add OpenRouter key → verify encrypted in DB → cannot retrieve raw

PHASE 4 — AGENT BUILDER + CRUD
  4.1  Create src/services/builder.service.ts
  4.2  Create src/tools/definitions.ts + src/tools/registry.ts
  4.3  Create /api/agents/generate route
  4.4  Create /api/agents route (GET, POST)
  4.5  Create /api/agents/[agentId] route (GET, PATCH, DELETE)
  4.6  Implement agent state machine in src/services/agent.service.ts
  4.7  Build /agents/new page (BuilderForm + BuilderPreview)
  4.8  Build /dashboard page
  4.9  Test: describe agent → generate config → save → view in dashboard

PHASE 5 — TOOL SYSTEM + DEPLOYMENT
  5.1  Implement all 5 tool handlers in /tools/handlers/
  5.2  Create src/services/tool.service.ts
  5.3  Create /api/agents/[agentId]/tools route
  5.4  Create /api/agents/[agentId]/deploy route
  5.5  Build /agents/[agentId]/settings page — Tools + Danger Zone tabs
  5.6  Test: add tools → configure → deploy (verify API key check)

PHASE 6 — AGENT RUNTIME + CHAT
  6.1  Create src/services/runtime.service.ts (full execution loop)
  6.2  Create src/services/log.service.ts
  6.3  Create /api/chat/[agentId] route (GET)
  6.4  Create /api/chat/[agentId]/send route (POST)
  6.5  Build ChatWindow, MessageBubble, ChatInput components
  6.6  Build /agents/[agentId]/chat page
  6.7  Test: send message → verify tool execution → verify logs written

PHASE 7 — AGENT DASHBOARD + ACCESS CONTROL
  7.1  Create src/services/access.service.ts
  7.2  Create /api/agents/[agentId]/access routes
  7.3  Create /api/logs/[agentId] route
  7.4  Build AgentDashboard, AgentCard, AgentStatusBadge components
  7.5  Build /agents/[agentId] page
  7.6  Build Access Control tab in settings
  7.7  Test: grant access to another user → verify they can chat → verify
       they cannot edit or see systemPrompt

PHASE 8 — MARKETPLACE
  8.1  Create src/services/marketplace.service.ts
  8.2  Create /api/agents/[agentId]/publish route
  8.3  Create /api/marketplace routes
  8.4  Build /marketplace page
  8.5  Build /marketplace/[agentId] page
  8.6  Test: publish agent → view in marketplace → request access → approve

PHASE 9 — BILLING MOCK
  9.1  Create src/lib/billing.ts
  9.2  Integrate billing checks into agent creation + tool addition routes
  9.3  Build /settings Plan tab with upgrade button
  9.4  Test: FREE user hits agent limit → blocked → upgrade → limit lifted

PHASE 10 — FINAL AUDIT
  10.1 Run TypeScript compiler: npx tsc --noEmit — fix ALL errors
  10.2 Verify every API route has session check before any logic
  10.3 Verify no raw API keys appear in any API response
  10.4 Verify agent state machine blocks invalid transitions
  10.5 Verify Pro tool gate blocks FREE users
  10.6 Full end-to-end test: new user → create agent → chat → publish


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 15 — CRITICAL ERROR PREVENTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

These are the most common failure points. Prevent them proactively:

[ERR-01] Prisma client not initialized:
  WRONG:  import { PrismaClient } from '@prisma/client'
          const prisma = new PrismaClient()  // Creates new connection per import
  RIGHT:  Singleton pattern in src/lib/db.ts using globalThis cache

[ERR-02] Missing `await` on Prisma calls:
  All Prisma operations are async. Every db.* call must be awaited.

[ERR-03] Missing JSON body parsing:
  Next.js App Router API routes need `await req.json()` to get body.
  Always wrap in try/catch — malformed JSON throws.

[ERR-04] NEXTAUTH_SECRET missing in production:
  Without NEXTAUTH_SECRET, sessions are invalid. Verify env on startup.

[ERR-05] AES decryption failure if IV is wrong:
  Store IV alongside encrypted key. Never reuse IV. Use crypto.randomBytes(16).

[ERR-06] OpenRouter requires specific headers:
  When using the openai SDK with OpenRouter, add:
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL,
    'X-Title': 'Neotrix'
  }

[ERR-07] Infinite render loops in chat:
  useEffect for message fetching must have stable dependency array.
  Do not include non-primitive objects without useMemo/useCallback.

[ERR-08] Agent page accessible without auth:
  The (platform)/layout.tsx auth guard MUST run server-side.
  Do not rely on client-side redirects for security.

[ERR-09] Stale agent status after deploy:
  After PATCH /api/agents/[agentId] with status change, invalidate
  the client cache. Use router.refresh() in Next.js App Router.

[ERR-10] Zod validation errors not surfaced to client:
  Catch ZodError separately from other errors:
    if (error instanceof ZodError) {
      return Response.json({ error: error.flatten() }, { status: 400 })
    }


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 16 — TYPE DEFINITIONS (COMPLETE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

src/types/agent.types.ts:

  export type AgentStatus =
    'DRAFT' | 'CONFIGURED' | 'DEPLOYED' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED'

  export type AccessRole = 'OWNER' | 'EDITOR' | 'CHATTER' | 'VIEWER'

  export interface Agent {
    id: string
    slug: string
    ownerId: string
    name: string
    description: string
    systemPrompt: string   // Only exposed to OWNER
    model: string
    status: AgentStatus
    isPublished: boolean
    version: number
    createdAt: Date
    updatedAt: Date
    tools: AgentTool[]
  }

  export interface AgentTool {
    id: string
    agentId: string
    toolName: string
    isPro: boolean
  }

  export interface GeneratedAgentConfig {
    name: string
    description: string
    systemPrompt: string
    suggestedTools: string[]
    model: string
  }

src/types/chat.types.ts:

  export type MessageRole = 'USER' | 'ASSISTANT' | 'TOOL'

  export interface Message {
    id: string
    sessionId: string
    userId: string
    role: MessageRole
    content: string
    toolCalls?: ToolCall[]
    createdAt: Date
  }

  export interface ChatSession {
    id: string
    agentId: string
    userId: string
    messages: Message[]
  }

src/types/tool.types.ts:

  export interface ToolDefinition {
    name: string
    description: string
    isPro: boolean
    openAISchema: Record<string, unknown>
  }

  export interface ToolCall {
    name: string
    result: unknown
  }

src/types/user.types.ts:

  export type Plan = 'FREE' | 'PRO'

  export interface User {
    id: string
    email: string
    name?: string
    plan: Plan
    createdAt: Date
  }

  export interface SafeApiKey {
    id: string
    provider: string
    label: string
    createdAt: Date
  }


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 17 — FINAL DELIVERY CHECKLIST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Before completing the build, verify every item in this list:

AUTHENTICATION
  ✓ User can register with email + password
  ✓ User can log in and receive a session
  ✓ Protected routes redirect unauthenticated users to /login
  ✓ Session is validated server-side on every API call

API KEYS
  ✓ User can add an OpenRouter API key
  ✓ Key is encrypted in the database (verify with direct DB query)
  ✓ Key is never returned in any API response

AGENT BUILDER
  ✓ User can describe an agent in natural language
  ✓ System generates a valid agent config via LLM
  ✓ User can edit the config before saving
  ✓ Agent is saved with status DRAFT

AGENT MANAGEMENT
  ✓ Agent state machine enforces valid transitions only
  ✓ FREE user cannot create more than 3 agents
  ✓ Owner can delete their agent (cascade deletes all related data)

TOOL SYSTEM
  ✓ Tools can be added to and removed from agents
  ✓ Pro tools are blocked for FREE plan users
  ✓ Tool handlers execute and return real data (not mocked undefined)

CHAT SYSTEM
  ✓ User can send a message to a deployed agent
  ✓ Agent responds using its system prompt and message history
  ✓ Tool calls execute and inject results back into context
  ✓ Chat is blocked if no API key is present (clear error message)
  ✓ Chat is blocked if agent is not in DEPLOYED or ACTIVE status
  ✓ Messages are persisted and reload on page refresh

ACCESS CONTROL
  ✓ Owner has full control
  ✓ CHATTER can only chat — cannot edit
  ✓ VIEWER can only view dashboard — cannot chat or edit
  ✓ systemPrompt is hidden from non-owners

MARKETPLACE
  ✓ Published agents appear in /marketplace
  ✓ Any authenticated user can view a published agent's public page
  ✓ Any user can request access to a published agent

BILLING (MOCK)
  ✓ FREE plan limits are enforced server-side
  ✓ Upgrade sets plan to PRO — limits are lifted immediately
  ✓ No payment processing code exists

TYPESCRIPT + CODE QUALITY
  ✓ npx tsc --noEmit passes with zero errors
  ✓ No `any` types in the codebase
  ✓ No unused imports or variables
  ✓ Every async function has error handling

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
END OF PROMPT — NEOTRIX MVP SPECIFICATION v ELITE-1.0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```