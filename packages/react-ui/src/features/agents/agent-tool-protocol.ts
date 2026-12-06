// agent-tool-protocol.ts — Production-grade version
// Structured tool call schema with Zod validation.
// This is the ONLY definition of what AI can change. Frontend rejects anything outside this schema.

import { z } from 'zod';

// ─── Schema: What the AI is ALLOWED to patch ──────────────────────────────

export const AgentConfigPatchSchema = z.object({
  name:         z.string().min(1).max(100).optional(),
  role:         z.string().min(1).max(200).optional(),
  description:  z.string().max(1000).optional(),
  systemPrompt: z.string().max(10000).optional(),
  model:        z.string().min(1).optional(),
  temperature:  z.number().min(0).max(1).optional(),
  skills:       z.array(z.string().min(1)).max(50).optional(),
  status:       z.enum(['ACTIVE', 'PAUSED', 'DRAFT']).optional(),
  avatarUrl:    z.string().url().optional().or(z.literal('')),
}).strict(); // .strict() → rejects any unknown fields

export type AgentConfigPatch = z.infer<typeof AgentConfigPatchSchema>;

// ─── Tool call envelope ────────────────────────────────────────────────────

export const AgentToolCallSchema = z.object({
  tool: z.literal('update_agent_config'),
  args: AgentConfigPatchSchema,
});

export type AgentToolCall = z.infer<typeof AgentToolCallSchema>;

// ─── Validation result ─────────────────────────────────────────────────────

export type ValidationResult =
  | { success: true; data: AgentToolCall }
  | { success: false; error: string };

/** Parse and strictly validate an AI message chunk as a structured tool call.
 *  Returns validation result — never throws. */
export function parseAndValidateToolCall(raw: string): ValidationResult | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{')) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return null; // not JSON — normal text token
  }

  const result = AgentToolCallSchema.safeParse(parsed);
  if (result.success) {
    return { success: true, data: result.data };
  }

  // It looked like a tool call but failed validation
  const errorMsg = result.error.issues
    .map(i => `${i.path.join('.')}: ${i.message}`)
    .join('; ');
  return { success: false, error: `Tool call validation failed: ${errorMsg}` };
}

// ─── System Prompt Compiler (deterministic) ────────────────────────────────

export type AgentForPrompt = {
  name: string;
  role?: string;
  systemPrompt?: string;
  skills?: string[];
  model?: string;
};

/** Compiles the Agent Builder system prompt deterministically from DB state.
 *  AI MUST emit structured JSON tool calls — never free-text config changes.
 *  This is the ONLY function allowed to produce the system prompt. */
export function compileAgentBuilderSystemPrompt(agent: AgentForPrompt): string {
  const skillsList = agent.skills?.length
    ? agent.skills.join(', ')
    : 'None';

  return `You are the configuration assistant for the Neotrix AI Agent named "${agent.name}".
You help users configure the agent through natural conversation.

## CURRENT AGENT STATE (from database — this is ground truth)
- Name: ${agent.name}
- Role: ${agent.role ?? 'Not set'}
- Model: ${agent.model ?? 'openai/gpt-4o-mini'}
- Active Skills: ${skillsList}
- System Prompt: ${agent.systemPrompt ? `"${agent.systemPrompt.slice(0, 200)}${agent.systemPrompt.length > 200 ? '...' : ''}"` : 'Not set'}

## ABSOLUTE RULES (NEVER VIOLATE)
1. When the user asks to change ANY agent configuration, you MUST emit a structured JSON tool call on its OWN LINE — never describe changes in prose.
2. The JSON must strictly follow this schema:
   { "tool": "update_agent_config", "args": { "<field>": <value> } }
3. Only include fields that are actually changing. Omit unchanged fields.
4. After emitting the JSON, write a brief human confirmation on the next line.
5. NEVER say "I'll update" or "I've changed" without emitting the JSON tool call.
6. NEVER invent fields — only use: name, role, description, systemPrompt, model, temperature, skills, status.
7. For skills, always send the FULL array (all active skills, not just the new one).

## VALID TOOL CALL EXAMPLES

User: "Make this a customer support agent"
{ "tool": "update_agent_config", "args": { "role": "Customer Support Specialist", "systemPrompt": "You are a professional customer support agent. Always be empathetic, clear, and solution-focused." } }
Done — role and system prompt updated.

User: "Enable Gmail and Slack, keep existing skills"
{ "tool": "update_agent_config", "args": { "skills": [${agent.skills?.map(s => `"${s}"`).join(', ') ?? ''}, "gmail", "slack"] } }
Done — Gmail and Slack added to active skills.

User: "Use Claude Sonnet"
{ "tool": "update_agent_config", "args": { "model": "anthropic/claude-3-5-sonnet-20241022" } }
Done — model updated to Claude 3.5 Sonnet.

User: "Set creativity to 0.3"
{ "tool": "update_agent_config", "args": { "temperature": 0.3 } }
Done — temperature set to 0.3 (more precise/focused).

## FOR GENERAL QUESTIONS
Respond normally in prose. Only emit tool calls when the user wants to change configuration.`;
}
