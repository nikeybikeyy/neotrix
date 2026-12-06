export type ModelTier = 'free' | 'pro' | 'enterprise';

export interface AIModel {
  id: string;                    // OpenRouter model ID
  displayName: string;           // Shown in UI
  provider: string;              // "Meta", "Mistral", "Anthropic", etc.
  providerLogo?: string;         // Provider icon
  color: string;                 // Accent color in UI
  tier: ModelTier;
  contextWindow: number;         // Tokens
  description: string;
  tags: string[];                // ["fast", "smart", "coding", "vision"]
  openrouterId: string;          // The actual OpenRouter model string
  isFeatured?: boolean;
  isNew?: boolean;
  pricePer1MTokens?: {
    input: number;
    output: number;
  };
}

export const MODELS: AIModel[] = [
  // FREE TIER — OpenRouter Free Models
  {
    id: 'mistral-7b-free',
    displayName: 'Mistral 7B',
    provider: 'Mistral AI',
    color: '#ff7000',
    tier: 'free',
    contextWindow: 32768,
    description: 'Fast and capable for most automation tasks',
    tags: ['fast', 'free', 'general'],
    openrouterId: 'mistralai/mistral-7b-instruct:free',
    isFeatured: true
  },
  {
    id: 'llama3-8b-free',
    displayName: 'Llama 3 8B',
    provider: 'Meta',
    color: '#0866ff',
    tier: 'free',
    contextWindow: 8192,
    description: "Meta's open source model, good for simple workflows",
    tags: ['fast', 'free', 'general'],
    openrouterId: 'meta-llama/llama-3-8b-instruct:free'
  },
  {
    id: 'llama3-70b-free',
    displayName: 'Llama 3 70B',
    provider: 'Meta',
    color: '#0866ff',
    tier: 'free',
    contextWindow: 8192,
    description: 'Larger Llama model with better reasoning',
    tags: ['free', 'smart', 'general'],
    openrouterId: 'meta-llama/llama-3-70b-instruct:free'
  },
  {
    id: 'gemma-7b-free',
    displayName: 'Gemma 7B',
    provider: 'Google',
    color: '#4285f4',
    tier: 'free',
    contextWindow: 8192,
    description: "Google's lightweight open model",
    tags: ['fast', 'free'],
    openrouterId: 'google/gemma-7b-it:free'
  },
  {
    id: 'deepseek-r1-free',
    displayName: 'DeepSeek R1',
    provider: 'DeepSeek',
    color: '#00b4d8',
    tier: 'free',
    contextWindow: 65536,
    description: 'Excellent reasoning and logic capabilities',
    tags: ['free', 'reasoning', 'smart'],
    openrouterId: 'deepseek/deepseek-r1:free',
    isFeatured: true,
    isNew: true
  },
  {
    id: 'qwen2-72b-free',
    displayName: 'Qwen2 72B',
    provider: 'Alibaba',
    color: '#ff6a00',
    tier: 'free',
    contextWindow: 131072,
    description: 'Powerful multilingual model with large context',
    tags: ['free', 'smart', 'multilingual'],
    openrouterId: 'qwen/qwen-2-72b-instruct:free'
  },

  // PRO TIER — Premium Models (Subscription Required)
  {
    id: 'claude-sonnet-4-6',
    displayName: 'Claude Sonnet 4.6',
    provider: 'Anthropic',
    color: '#d97706',
    tier: 'pro',
    contextWindow: 200000,
    description: 'Most intelligent Claude model. Superior reasoning and workflow design.',
    tags: ['smart', 'coding', 'reasoning', 'premium'],
    openrouterId: 'anthropic/claude-sonnet-4-6',
    isFeatured: true,
    pricePer1MTokens: { input: 3, output: 15 }
  },
  {
    id: 'claude-opus-4-6',
    displayName: 'Claude Opus 4.6',
    provider: 'Anthropic',
    color: '#d97706',
    tier: 'pro',
    contextWindow: 200000,
    description: 'Most powerful Claude for complex multi-agent workflows',
    tags: ['smart', 'complex', 'premium'],
    openrouterId: 'anthropic/claude-opus-4-6',
    pricePer1MTokens: { input: 15, output: 75 }
  },
  {
    id: 'gpt-4o',
    displayName: 'GPT-4o',
    provider: 'OpenAI',
    color: '#10a37f',
    tier: 'pro',
    contextWindow: 128000,
    description: "OpenAI's flagship model with vision and tool use",
    tags: ['smart', 'vision', 'coding', 'premium'],
    openrouterId: 'openai/gpt-4o',
    isFeatured: true,
    pricePer1MTokens: { input: 5, output: 15 }
  },
  {
    id: 'gpt-4o-mini',
    displayName: 'GPT-4o Mini',
    provider: 'OpenAI',
    color: '#10a37f',
    tier: 'pro',
    contextWindow: 128000,
    description: 'Fast and affordable GPT-4 level model',
    tags: ['fast', 'smart', 'premium'],
    openrouterId: 'openai/gpt-4o-mini',
    pricePer1MTokens: { input: 0.15, output: 0.6 }
  },
  {
    id: 'gemini-pro-1-5',
    displayName: 'Gemini 1.5 Pro',
    provider: 'Google',
    color: '#4285f4',
    tier: 'pro',
    contextWindow: 2000000,
    description: 'Massive 2M context window, excellent for large workflows',
    tags: ['smart', 'vision', 'premium', 'large-context'],
    openrouterId: 'google/gemini-pro-1.5',
    pricePer1MTokens: { input: 3.5, output: 10.5 }
  },
  {
    id: 'gemini-flash-1-5',
    displayName: 'Gemini 1.5 Flash',
    provider: 'Google',
    color: '#4285f4',
    tier: 'pro',
    contextWindow: 1000000,
    description: 'Fast Gemini model, great price-performance',
    tags: ['fast', 'premium'],
    openrouterId: 'google/gemini-flash-1.5',
    pricePer1MTokens: { input: 0.075, output: 0.3 }
  },
  {
    id: 'llama3-405b',
    displayName: 'Llama 3.1 405B',
    provider: 'Meta',
    color: '#0866ff',
    tier: 'pro',
    contextWindow: 131072,
    description: "Meta's largest and most powerful open source model",
    tags: ['smart', 'premium', 'large'],
    openrouterId: 'meta-llama/llama-3.1-405b-instruct',
    pricePer1MTokens: { input: 2.7, output: 2.7 }
  },

  // BYOK — Bring Your Own API Key
  {
    id: 'custom-key',
    displayName: 'My API Key',
    provider: 'Custom',
    color: '#6366f1',
    tier: 'free',
    contextWindow: 0,
    description: 'Use your own OpenRouter API key to access any model',
    tags: ['custom', 'byok'],
    openrouterId: 'custom'
  }
];

export const FREE_MODELS = MODELS.filter(m => m.tier === 'free');
export const PRO_MODELS = MODELS.filter(m => m.tier === 'pro');
export const DEFAULT_MODEL = MODELS.find(m => m.id === 'mistral-7b-free')!;
