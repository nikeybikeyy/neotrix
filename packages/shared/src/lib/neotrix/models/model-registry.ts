export type ModelCategory =
  | 'llm'
  | 'lcm'
  | 'vlm'
  | 'slm'
  | 'moe'
  | 'mlm'
  | 'lam'
  | 'sam';

export interface ModelDefinition {
  id: string;
  name: string;
  provider: 'openrouter';
  category: ModelCategory;
  isFree: boolean;
  contextLength?: number;
  fallbacks: string[];
  priority: number;
  costPer1kTokens: number;
  isAvailable?: boolean;
}

// Global Billing Toggle
export const billingEnabled = false;

// Core Registry Definition
export const MODEL_REGISTRY: Record<string, ModelDefinition> = {
  // Free / Fast models
  'google/gemini-flash-1.5': {
    id: 'google/gemini-flash-1.5',
    name: 'Gemini 1.5 Flash',
    provider: 'openrouter',
    category: 'llm',
    isFree: true,
    contextLength: 1048576,
    fallbacks: ['anthropic/claude-3-haiku', 'meta-llama/llama-3-8b-instruct'],
    priority: 1,
    costPer1kTokens: 0.15,
    isAvailable: true
  },
  'meta-llama/llama-3-8b-instruct': {
    id: 'meta-llama/llama-3-8b-instruct',
    name: 'LLaMA 3 (8B)',
    provider: 'openrouter',
    category: 'slm',
    isFree: true,
    contextLength: 8192,
    fallbacks: ['google/gemini-flash-1.5'],
    priority: 2,
    costPer1kTokens: 0.08,
    isAvailable: true
  },

  // Premium / Pro models
  'anthropic/claude-3.5-sonnet': {
    id: 'anthropic/claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'openrouter',
    category: 'llm',
    isFree: false,
    contextLength: 200000,
    fallbacks: ['openai/gpt-4o', 'google/gemini-1.5-pro'],
    priority: 10,
    costPer1kTokens: 3.00,
    isAvailable: true
  },
  'openai/gpt-4o': {
    id: 'openai/gpt-4o',
    name: 'GPT-4o',
    provider: 'openrouter',
    category: 'vlm',
    isFree: false,
    contextLength: 128000,
    fallbacks: ['anthropic/claude-3.5-sonnet', 'google/gemini-1.5-pro'],
    priority: 11,
    costPer1kTokens: 5.00,
    isAvailable: true
  },
  'google/gemini-1.5-pro': {
    id: 'google/gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'openrouter',
    category: 'llm',
    isFree: false,
    contextLength: 2097152,
    fallbacks: ['anthropic/claude-3.5-sonnet', 'openai/gpt-4o'],
    priority: 12,
    costPer1kTokens: 3.50,
    isAvailable: true
  },
  'anthropic/claude-3-haiku': {
    id: 'anthropic/claude-3-haiku',
    name: 'Claude 3 Haiku',
    provider: 'openrouter',
    category: 'slm',
    isFree: false,
    contextLength: 200000,
    fallbacks: ['google/gemini-flash-1.5', 'meta-llama/llama-3-8b-instruct'],
    priority: 20,
    costPer1kTokens: 0.25,
    isAvailable: true
  }
};
