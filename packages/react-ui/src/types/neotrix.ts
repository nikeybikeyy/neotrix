export interface McpTool {
  id: string;
  name: string;
  description: string;
  status: 'connected' | 'disconnected';
  url?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'idle' | 'busy' | 'offline';
  model: string;
  tasksCompleted: number;
  successRate: number;
  avatar: string;
  mcpTools: McpTool[];
  teamId?: string;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  description: string;
  agentIds: string[];
}

const DEFAULT_TOOLS: McpTool[] = [
  { id: 'facebook', name: 'Facebook Ads', description: 'Create & manage ad campaigns, upload creatives', status: 'disconnected' },
  { id: 'higgsfield', name: 'Higgsfield', description: 'AI video generation, motion graphics', status: 'disconnected' },
  { id: 'hubspot', name: 'HubSpot CRM', description: 'Lead management, deal tracking, email sync', status: 'disconnected' },
  { id: 'stripe', name: 'Stripe', description: 'Payments, invoices, subscriptions', status: 'disconnected' },
  { id: 'slack', name: 'Slack', description: 'Messaging, channels, notifications', status: 'disconnected' },
  { id: 'gmail', name: 'Gmail', description: 'Send & read emails, manage threads', status: 'disconnected' },
  { id: 'notion', name: 'Notion', description: 'Databases, pages, knowledge base', status: 'disconnected' },
  { id: 'github', name: 'GitHub', description: 'Repos, PRs, issues, code review', status: 'disconnected' },
  { id: 'postgres', name: 'PostgreSQL', description: 'Database queries, schema management', status: 'disconnected' },
  { id: 'openai', name: 'OpenAI', description: 'GPT-4o, DALL-E, embeddings', status: 'disconnected' },
  { id: 'clickup', name: 'ClickUp', description: 'Task management, docs, goals, whiteboards', status: 'disconnected' },
];

let _tools: McpTool[] | null = null;
let _toolsPromise: Promise<McpTool[]> | null = null;

function ensureToolsLoaded(): void {
  if (_tools) return;
  if (_toolsPromise) return;

  _toolsPromise = (async () => {
    try {
      const res = await fetch('/api/v1/mcp-tools', { signal: AbortSignal.timeout(5000) });
      if (!res.ok) { _tools = [...DEFAULT_TOOLS]; return _tools; }
      const data = await res.json() as McpTool[];
      _tools = data.length > 0 ? data : [...DEFAULT_TOOLS];
    } catch {
      _tools = [...DEFAULT_TOOLS];
    }
    return _tools!;
  })();
}

export function getMcpTools(): McpTool[] {
  if (!_tools) ensureToolsLoaded();
  return _tools ?? [...DEFAULT_TOOLS];
}

export function createMcpTool(name: string, description?: string): McpTool {
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  return { id, name, description: description || `${name} integration`, status: 'disconnected' };
}

const STOP_WORDS = new Set([
  'agent', 'employee', 'worker', 'assistant', 'bot', 'help', 'need', 'want', 'create',
  'connect', 'integrate', 'manage', 'build', 'make', 'use', 'get', 'set', 'run', 'go',
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'they', 'their', 'what', 'when',
  'where', 'which', 'who', 'how', 'would', 'could', 'should', 'will', 'can', 'all',
  'just', 'like', 'new', 'one', 'two', 'some', 'each', 'every', 'both', 'more', 'most',
  'other', 'many', 'much', 'also', 'very', 'too', 'now', 'then', 'here', 'there',
  'about', 'into', 'over', 'after', 'before', 'between', 'through', 'during', 'without',
  'automatically', 'pro', 'expert', 'smart', 'fast', 'quick', 'easy', 'simple',
  'online', 'digital', 'basic', 'advanced', 'custom', 'personal', 'best', 'top',
  'great', 'awesome', 'good', 'nice', 'perfect', 'real', 'high', 'low', 'full',
  'auto', 'api', 'tool', 'system', 'platform', 'service', 'app', 'application',
  'data', 'content', 'social', 'media', 'email', 'website', 'web', 'site',
  'account', 'profile', 'dashboard', 'report', 'task', 'project', 'team', 'work',
  'marketing', 'sales', 'support', 'hr', 'finance', 'analytics', 'seo', 'crm',
  'lead', 'leads', 'campaign', 'campaigns', 'post', 'posts', 'page', 'pages',
  'message', 'messages', 'chat', 'notification', 'notifications', 'file', 'files',
  'image', 'images', 'video', 'videos', 'document', 'documents', 'spreadsheet',
  'text', 'code', 'design', 'ui', 'ux', 'product', 'feature', 'update',
  'generate', 'analyze', 'create', 'schedule', 'optimize', 'track', 'monitor',
  'sent', 'send', 'receive', 'reply', 'forward', 'delete', 'edit', 'save',
  'upload', 'download', 'import', 'export', 'sync', 'merge', 'backup',
  'instagram', 'twitter', 'linkedin', 'tiktok', 'youtube', 'pinterest',
  'snapchat', 'reddit', 'discord', 'telegram', 'whatsapp', 'messenger',
  'wechat', 'line', 'signal', 'zoom', 'meet', 'teams', 'webex',
  'google', 'microsoft', 'apple', 'amazon', 'meta', 'openai', 'anthropic',
  'google-drive', 'dropbox', 'onedrive', 'box', 'icloud',
  'jira', 'asana', 'trello', 'basecamp', 'clickup', 'monday', 'wrike',
  'airtable', 'smartsheet', 'excel', 'sheets', 'word', 'docs', 'slides',
  'shopify', 'woocommerce', 'magento', 'bigcommerce', 'square', 'paypal',
  'zapier', 'make', 'n8n', 'ifttt', 'workato', 'tray',
  'salesforce', 'zendesk', 'intercom', 'freshdesk', 'helpscout', 'hubspot',
  'mailchimp', 'sendgrid', 'sendinblue', 'brevo', 'constant-contact',
  'calendly', 'cal-com', 'acuity', 'bookings', 'scheduler',
  'segment', 'mixpanel', 'amplitude', 'hotjar', 'fullstory', 'heap',
  'datadog', 'new-relic', 'sentry', 'logrocket', 'bugsnag', 'rollbar',
  'vercel', 'netlify', 'render', 'heroku', 'aws', 'gcp', 'azure', 'cloudflare',
]);

export function detectMcpTools(prompt: string): McpTool[] {
  const lower = prompt.toLowerCase();
  const found: McpTool[] = [];
  const tools = getMcpTools();

  const knownKeywords: Record<string, string[]> = {
    facebook: ['facebook', 'meta', 'fb ads', 'facebook ads', 'fb'],
    higgsfield: ['higgsfield', 'higgs', 'video gen'],
    hubspot: ['hubspot', 'crm', 'leads'],
    stripe: ['stripe', 'payment', 'invoice', 'billing'],
    slack: ['slack', 'messaging', 'channel'],
    gmail: ['gmail', 'email', 'mail'],
    notion: ['notion', 'wiki', 'knowledge'],
    github: ['github', 'git', 'repository', 'code'],
    postgres: ['postgres', 'database', 'sql', 'db'],
    openai: ['openai', 'gpt', 'dall-e'],
    clickup: ['clickup', 'click up', 'tasks', 'project management'],
  };

  for (const [id, triggers] of Object.entries(knownKeywords)) {
    if (triggers.some(t => lower.includes(t))) {
      if (!found.find(f => f.id === id)) {
        const tool = tools.find(t => t.id === id);
        if (tool) found.push(tool);
      }
    }
  }

  const contextPhrases = [
    'i need', 'i want', 'connect', 'integrate', 'use the',
    'post to', 'post on', 'send via', 'manage my', 'create in',
    'with my', 'for my', 'access', 'login to', 'log into',
    'sign into', 'sign in to', 'through', 'using',
  ];

  const words = prompt.split(/[\s,.;:!?()]+/).filter(w => w.length > 2);
  const titleCaseWords = words.filter(w =>
    /^[A-Z][a-z]/.test(w) ||
    /^[A-Z][a-z]+\s[A-Z][a-z]+/.test(w) ||
    /^[A-Z]{2,}/.test(w)
  );

  const candidateWords = new Set<string>();

  for (const phrase of contextPhrases) {
    const idx = lower.indexOf(phrase);
    if (idx >= 0) {
      const after = prompt.slice(idx + phrase.length).trim();
      const nextWord = after.split(/[\s,.;:!?]+/)[0]?.trim();
      if (nextWord && nextWord.length > 2 && !STOP_WORDS.has(nextWord.toLowerCase())) {
        candidateWords.add(nextWord);
      }
      const nextTwo = after.split(/[\s,.;:!?]+/).slice(0, 2).join(' ').trim();
      if (nextTwo.split(' ').length === 2 && !STOP_WORDS.has(nextTwo.toLowerCase())) {
        candidateWords.add(nextTwo);
      }
    }
  }

  for (const w of titleCaseWords) {
    if (!STOP_WORDS.has(w.toLowerCase())) {
      candidateWords.add(w);
    }
  }

  for (const candidate of candidateWords) {
    const id = candidate.toLowerCase().replace(/[^a-z0-9]/g, '-');
    if (!found.find(f => f.id === id)) {
      const existing = tools.find(t => t.id === id);
      if (existing) {
        found.push(existing);
      } else {
        found.push(createMcpTool(candidate, `${candidate} integration`));
      }
    }
  }

  return found;
}
