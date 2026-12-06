/**
 * NeoTrix AI Brain — Intent Classification & Out-of-Scope Handling
 * 
 * This utility classifies user input as either a WORKFLOW_REQUEST or OUT_OF_SCOPE,
 * and provides structured responses for off-topic messages.
 */

export type RequestType = 'WORKFLOW_REQUEST' | 'OUT_OF_SCOPE';

export type SystemState = 
  | 'idle' 
  | 'listening'
  | 'thinking'      // Parsing intent
  | 'planning'      // Creating flow structure  
  | 'generating'    // Building nodes
  | 'rendering'     // Placing on canvas
  | 'ready'         // Flow complete, user can edit
  | 'error';

export interface IntentResult {
  triggerService: string | null;
  actionService: string | null;
  conditions: string[];
  description: string;
  confidence: number;
}

export interface ThinkingStep {
  icon: string;
  label: string;
  durationMs: number;
}

export const THINKING_SEQUENCE: ThinkingStep[] = [
  { icon: 'brain', label: 'Understanding your intent...', durationMs: 800 },
  { icon: 'zap', label: 'Identifying services...', durationMs: 600 },
  { icon: 'wrench', label: 'Planning flow architecture...', durationMs: 700 },
  { icon: 'sparkles', label: 'Generating nodes...', durationMs: 500 },
  { icon: 'rocket', label: 'Opening builder...', durationMs: 400 },
];

const WORKFLOW_KEYWORDS = [
  'when', 'trigger', 'send', 'automate', 'connect', 
  'if', 'then', 'notify', 'create', 'update', 'sync', 
  'schedule', 'build', 'flow', 'workflow', 'bot', 'agent',
  'webhook', 'api', 'stripe', 'slack', 'gmail', 'notion',
  'discord', 'email', 'spreadsheet', 'database', 'payment',
  'invoice', 'order', 'customer', 'ticket', 'support',
  'deploy', 'monitor', 'alert', 'backup', 'scrape',
  'integrate', 'pipe', 'route', 'transform', 'filter',
];

const OFF_TOPIC_PATTERNS: RegExp[] = [
  /^(hi|hello|hey|yo|sup|سلام|مرحبا|أهلا|hola|bonjour)\b/i,
  /^(how are you|what's up|كيفك|عامل إيه|how do you do)/i,
  /write.*code/i,
  /tell me.*joke/i,
  /what is.*meaning of life/i,
  /^(who are you|what are you)/i,
  /play.*game/i,
  /tell me.*story/i,
  /^(thanks|thank you|thx)$/i,
  /^(goodbye|bye|see ya|later)$/i,
  /help me.*homework/i,
  /explain.*physics|math|chemistry|history/i,
  /translate.*to/i,
  /write.*essay|poem|song/i,
];

/**
 * Classifies user input as a workflow request or off-topic.
 */
export function classifyRequest(input: string): RequestType {
  const lower = input.toLowerCase().trim();
  
  const isWorkflow = WORKFLOW_KEYWORDS.some(kw => lower.includes(kw));
  const isOffTopic = OFF_TOPIC_PATTERNS.some(p => p.test(lower));
  
  // If it contains workflow keywords, treat as workflow even if greeting-like
  if (isWorkflow) return 'WORKFLOW_REQUEST';
  if (isOffTopic) return 'OUT_OF_SCOPE';
  
  // Default: if short and no keywords, likely off-topic; if longer, might be workflow
  if (lower.split(' ').length <= 3) return 'OUT_OF_SCOPE';
  return 'WORKFLOW_REQUEST';
}

/**
 * Returns a structured off-topic response.
 */
export function getOutOfScopeResponse(input: string): string {
  // Detect rough topic
  let detectedTopic = 'general conversation';
  if (/code|program|script|function/i.test(input)) detectedTopic = 'coding assistance';
  if (/joke|funny|humor/i.test(input)) detectedTopic = 'entertainment';
  if (/math|physics|chemistry|history|science/i.test(input)) detectedTopic = 'academic topics';
  if (/hi|hello|hey|how are/i.test(input)) detectedTopic = 'casual chat';
  if (/translate/i.test(input)) detectedTopic = 'translation';

  return `I'm specialized in building and optimizing automated workflows.\n\nI'm not able to help with **${detectedTopic}**, but I can help you:\n\n• **Design a workflow** — e.g. "When a Stripe payment comes in, send a Slack notification"\n• **Connect services** — Link your tools like Gmail, Notion, Discord, and more\n• **Optimize existing flows** — Make your automations faster and more reliable\n\nWhat would you like to automate?`;
}

/**
 * Parse a workflow request to extract intent (lightweight heuristic version).
 */
export function parseWorkflowIntent(input: string): IntentResult {
  const lower = input.toLowerCase();
  
  const services = [
    'stripe', 'slack', 'gmail', 'notion', 'discord', 'github', 
    'sheets', 'google sheets', 'airtable', 'hubspot', 'zendesk',
    'twilio', 'sendgrid', 'shopify', 'wordpress', 'telegram',
    'twitter', 'linkedin', 'trello', 'jira', 'asana',
    'dropbox', 'google drive', 'onedrive', 'firebase',
  ];
  
  const foundServices = services.filter(s => lower.includes(s));
  
  return {
    triggerService: foundServices[0] || null,
    actionService: foundServices[1] || foundServices[0] || null,
    conditions: [],
    description: input,
    confidence: foundServices.length >= 2 ? 0.94 : foundServices.length === 1 ? 0.82 : 0.65,
  };
}
