import { httpClient, HttpMethod } from '@neotrix/pieces-common'
import { AIProviderModel, AIProviderModelType, OpenRouterProviderAuthConfig, OpenRouterProviderConfig } from '@neotrix/shared'
import { AIProviderStrategy } from './ai-provider'

export const openRouterProvider: AIProviderStrategy<OpenRouterProviderAuthConfig, OpenRouterProviderConfig> = {
    name: 'OpenRouter',
    async listModels(_authConfig: OpenRouterProviderAuthConfig, _config: OpenRouterProviderConfig): Promise<AIProviderModel[]> {
        const res = await httpClient.sendRequest<{ data: OpenRouterModel[] }>({
            url: 'https://openrouter.ai/api/v1/models',
            method: HttpMethod.GET,
            headers: {
                'Content-Type': 'application/json',
            },
        })

        const { data } = res.body

        return data.map((model: OpenRouterModel) => ({
            id: model.id,
            name: model.name,
            type: model.architecture?.output_modalities?.includes('image') ? AIProviderModelType.IMAGE : AIProviderModelType.TEXT,
            isFree: model.pricing !== null && model.pricing.prompt === '0' && model.pricing.completion === '0',
        }))
    },
}

type OpenRouterModel = {
    id: string
    name: string
    architecture: {
        output_modalities: string[]
    }
    pricing: {
        prompt: string
        completion: string
    } | null
}
