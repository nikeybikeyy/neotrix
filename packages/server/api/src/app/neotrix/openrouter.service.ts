import { FastifyReply, FastifyBaseLogger } from 'fastify';
import { MODEL_REGISTRY, billingEnabled } from '@neotrix/shared';
import { distributedStore } from '../database/redis-connections';

const HARD_SPEND_TOKEN_LIMIT = 50000; // 50k tokens hard limit per agent

export interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ToolDefinition {
  type: 'function'
  function: {
    name: string
    description?: string
    parameters: Record<string, unknown>
  }
}

export interface OpenRouterChatRequest {
  model: string;
  messages: OpenRouterMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
  tools?: ToolDefinition[];
  tool_choice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
  simulate503?: boolean;
  agentId?: string;
}

export class OpenRouterService {
  private readonly baseUrl = 'https://openrouter.ai/api/v1';
  private log: FastifyBaseLogger;

  constructor(log?: FastifyBaseLogger) {
    this.log = log ?? (console as unknown as FastifyBaseLogger);
  }

  private getApiKey(customKey?: string): string {
    const key = customKey || process.env.NT_OPENROUTER_API_KEY;
    if (!key) {
      throw new Error('No OpenRouter API key available. Please set NT_OPENROUTER_API_KEY or provide a BYOK key.');
    }
    return key;
  }

  /**
   * Model Fallback Engine executing the underlying action with dynamic model selection.
   */
  async executeWithFallback<T>(
    initialModel: string,
    action: (modelId: string, isFallback: boolean) => Promise<T>,
    onErrorEvent?: (fromModel: string, toModel: string) => void,
    agentId?: string
  ): Promise<{ result: T, attemptedModels: string[], finalModelUsed: string }> {
    const modelsToTry = [initialModel];
    const registryEntry = MODEL_REGISTRY[initialModel];
    
    if (registryEntry && registryEntry.fallbacks && registryEntry.fallbacks.length > 0) {
        modelsToTry.push(...registryEntry.fallbacks);
    }

    if (agentId) {
        // Enforce hard spend limit
        const cacheStore = await distributedStore;
        const currentUsageRaw = await cacheStore.get<number>(`spend_limit:${agentId}`);
        const currentUsage = currentUsageRaw ?? 0;
        
        if (currentUsage > HARD_SPEND_TOKEN_LIMIT) {
            this.log.warn({ agentId, currentUsage }, '[SpendBreaker] Agent exceeded hard spend limit');
            throw new Error('429 HARD_SPEND_LIMIT: This agent has exceeded its allowed run budget.');
        }
        
        // Optimistic increment
        await cacheStore.put(`spend_limit:${agentId}`, currentUsage + 100);
    }

    const attemptedModels: string[] = [];

    for (let i = 0; i < modelsToTry.length; i++) {
        const currentModel = modelsToTry[i];
        attemptedModels.push(currentModel);

        if (billingEnabled) {
            // validateUsage(agentId, currentModel);
        }

        try {
            const isFallback = i > 0;
            const res = await action(currentModel, isFallback);
            return {
                result: res,
                attemptedModels,
                finalModelUsed: currentModel
            };
        } catch (error: any) {
            const errMsg = error.message.toLowerCase();
            const isRetryable = errMsg.includes('503') || errMsg.includes('429') || errMsg.includes('timeout') || errMsg.includes('capacity');

            if (isRetryable && i < modelsToTry.length - 1) {
                const nextModel = modelsToTry[i + 1];
                this.log.warn({ currentModel, nextModel, err: error.message }, '[FallbackEngine] Model failed, initiating fallback');
                if (onErrorEvent) {
                    onErrorEvent(currentModel, nextModel);
                }
                continue;
            }
            
            throw error;
        }
    }
    throw new Error('All fallback models exhausted');
  }

  /**
   * Standard blocking chat completion. Good for JSON generation.
   */
  async chat(request: OpenRouterChatRequest, customKey?: string, deterministicModel?: string): Promise<{ message: { content: string; role?: string; tool_calls?: unknown[] }, attemptedModels: string[], finalModelUsed: string }> {
    const apiKey = this.getApiKey(customKey);
    
    // Determinism constraint: If we are replying a past execution, lock strictly to the given model without falling back
    if (deterministicModel) {
        if (billingEnabled) { /* validateUsage hook */ }
        const result = await this._chatAttempt(deterministicModel, request, apiKey);
        return { message: result, attemptedModels: [deterministicModel], finalModelUsed: deterministicModel };
    }

    const { result, attemptedModels, finalModelUsed } = await this.executeWithFallback(
        request.model,
        async (currentModel) => {
             return this._chatAttempt(currentModel, request, apiKey);
        },
        undefined,
        request.agentId
    );
    
    return { message: result, attemptedModels, finalModelUsed };
  }

  private async _chatAttempt(modelId: string, request: OpenRouterChatRequest, apiKey: string): Promise<{ content: string; role?: string; tool_calls?: unknown[] }> {
    if (request.simulate503) {
         throw new Error('503 MODEL_CAPACITY_EXHAUSTED (Simulated for Verification)');
    }

    const body = { ...request, model: modelId, stream: false };
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 30000); // 30s timeout

    try {
        const response = await fetch(`${this.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
            'Authorization': `Bearer ${apiKey}`,
            'HTTP-Referer': process.env.WEBHOOK_URL || 'http://localhost:4200',
            'X-Title': 'Neotrix Platform',
            'Content-Type': 'application/json'
            },
            body: JSON.stringify(body),
            signal: ac.signal
        });

        if (!response.ok) {
            const errObj = await response.json().catch(() => ({}));
            throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${JSON.stringify(errObj)}`);
        }

        const data = await response.json();
        return data.choices?.[0]?.message || { content: '' };
    } catch (error) {
        this.log.error({ error }, '[OpenRouterService] Chat Error');
        throw error;
    } finally {
        clearTimeout(timer);
    }
  }

  /**
   * Streams chat completions directly to a Fastify reply using SSE format.
   * Emits raw `model_selection` and `model_fallback` JSON event markers.
   */
  async chatStream(request: OpenRouterChatRequest, reply: FastifyReply, customKey?: string, deterministicModel?: string): Promise<{ attemptedModels: string[], finalModelUsed: string }> {
    const apiKey = this.getApiKey(customKey);
    
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');
    
    // Utility to emit internal system markers over SSE
    const emitSystemEvent = (type: string, payload: any) => {
        const evt = JSON.stringify({ type, ...payload });
        reply.raw.write(`data: ${evt}\n\n`);
    };

    if (deterministicModel) {
        emitSystemEvent('model_selection', { model: deterministicModel });
        await this._chatStreamAttempt(deterministicModel, request, reply, apiKey);
        // streamAttempt closes the reply 
        return { attemptedModels: [deterministicModel], finalModelUsed: deterministicModel };
    }

    let emitFallback = false;
    const { attemptedModels, finalModelUsed } = await this.executeWithFallback(
        request.model,
        async (currentModel, isFallback) => {
             if (isFallback) {
                 emitFallback = true;
             } else {
                 emitSystemEvent('model_selection', { model: currentModel });
             }
             await this._chatStreamAttempt(currentModel, request, reply, apiKey);
        },
        (fromModel, toModel) => {
             emitSystemEvent('model_fallback', { from: fromModel, to: toModel });
        },
        request.agentId
    );

    return { attemptedModels, finalModelUsed };
  }

  private async _chatStreamAttempt(modelId: string, request: OpenRouterChatRequest, reply: FastifyReply, apiKey: string): Promise<void> {
    const body = { ...request, model: modelId, stream: true };
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 8000); // 8s connection timeout for streams

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.WEBHOOK_URL || 'http://localhost:4200',
        'X-Title': 'Neotrix Platform',
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(body),
    signal: ac.signal
    });
    
    clearTimeout(timer);

    if (!response.ok) {
    const errStr = await response.text();
    throw new Error(`OpenRouter streaming error: ${response.status} - ${errStr}`);
    }

    if (!response.body) {
    throw new Error('No response body for stream');
    }

    const bodyIterable = response.body as unknown as AsyncIterable<Buffer>;
    
    for await (const chunk of bodyIterable) {
    const lines = chunk.toString().split('\n').filter((line: string) => line.trim() !== '');
    
    for (const line of lines) {
        if (line.replace(/^data: /, '') === '[DONE]') {
        continue;
        }
        if (line.startsWith('data: ')) {
        try {
            const data = JSON.parse(line.slice(6));
            // Ensure this is typical streaming delta instead of system events
            const content = data.choices?.[0]?.delta?.content || '';
            if (content) {
               reply.raw.write(`data: ${JSON.stringify(content)}\n\n`);
            }
        } catch (e) {
            // Ignore malformed chunks
        }
        }
    }
    }

    reply.raw.write('data: [DONE]\n\n');
    reply.raw.end();
  }
}

export const openRouterService = new OpenRouterService();
