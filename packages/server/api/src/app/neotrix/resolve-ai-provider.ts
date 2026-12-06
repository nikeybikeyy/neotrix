import { AIProviderName, BaseAIProviderAuthConfig } from '@neotrix/shared'
import { FastifyBaseLogger } from 'fastify'
import { aiProviderService } from '../ai/ai-provider-service'

export interface ResolvedAIProvider {
    apiKey: string
    model: string
    baseURL: string
    providerUsed: string
    useOpenRouterHeaders: boolean
}

/**
 * Resolves the best available AI provider for the current platform.
 * Priority: OpenAI BYOK → Anthropic BYOK → Google BYOK → OpenRouter Free
 * 
 * @throws Error if no API key is available from any source
 */
export async function resolveAIProvider(
    platformId: string,
    log: FastifyBaseLogger,
    options?: { preferredModel?: string }
): Promise<ResolvedAIProvider> {
    const customProviders = await aiProviderService(log).listProviders(platformId)
    const openAiProvider = customProviders.find(p => p.provider === AIProviderName.OPENAI)
    const anthropicProvider = customProviders.find(p => p.provider === AIProviderName.ANTHROPIC)
    const googleProvider = customProviders.find(p => p.provider === AIProviderName.GOOGLE)

    if (openAiProvider) {
        const { auth } = await aiProviderService(log).getConfigOrThrow({ platformId, provider: AIProviderName.OPENAI })
        return {
            apiKey: (auth as BaseAIProviderAuthConfig).apiKey,
            model: options?.preferredModel ?? 'gpt-4o',
            baseURL: 'https://api.openai.com/v1',
            providerUsed: 'openai-byok',
            useOpenRouterHeaders: false,
        }
    }

    if (anthropicProvider) {
        const { auth } = await aiProviderService(log).getConfigOrThrow({ platformId, provider: AIProviderName.ANTHROPIC })
        return {
            apiKey: (auth as BaseAIProviderAuthConfig).apiKey,
            model: options?.preferredModel ?? 'claude-sonnet-4-20250514',
            baseURL: 'https://api.anthropic.com/v1',
            providerUsed: 'anthropic-byok',
            useOpenRouterHeaders: false,
        }
    }

    if (googleProvider) {
        const { auth } = await aiProviderService(log).getConfigOrThrow({ platformId, provider: AIProviderName.GOOGLE })
        return {
            apiKey: (auth as BaseAIProviderAuthConfig).apiKey,
            model: options?.preferredModel ?? 'gemini-2.5-flash-preview-05-20',
            baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
            providerUsed: 'google-byok',
            useOpenRouterHeaders: false,
        }
    }

    // Fallback to OpenRouter Free
    const apiKey = process.env.NT_OPENROUTER_API_KEY
    if (!apiKey) {
        throw new Error('No AI API key configured. Set NT_OPENROUTER_API_KEY or configure a provider in Platform Settings.')
    }

    return {
        apiKey,
        model: 'google/gemini-2.0-flash-lite-preview-02-05:free',
        baseURL: 'https://openrouter.ai/api/v1',
        providerUsed: 'openrouter-free',
        useOpenRouterHeaders: true,
    }
}

/**
 * Creates an OpenAI-compatible client from a resolved provider.
 */
export async function createAIClient(provider: ResolvedAIProvider) {
    const { OpenAI } = await import('openai')
    return new OpenAI({
        apiKey: provider.apiKey,
        baseURL: provider.baseURL,
        ...(provider.useOpenRouterHeaders ? {
            defaultHeaders: {
                'HTTP-Referer': 'https://neotrix.com',
                'X-Title': 'Neotrix',
            },
        } : {}),
    })
}
