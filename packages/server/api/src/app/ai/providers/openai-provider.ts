import { httpClient, HttpMethod } from '@neotrix/pieces-common'
import { AIProviderModel, AIProviderModelType, OpenAIProviderAuthConfig, OpenAIProviderConfig } from '@neotrix/shared'
import { AIProviderStrategy } from './ai-provider'

export const openaiProvider: AIProviderStrategy<OpenAIProviderAuthConfig, OpenAIProviderConfig> = {
    name: 'OpenAI',
    async listModels(authConfig: OpenAIProviderAuthConfig, _config: OpenAIProviderConfig): Promise<AIProviderModel[]> {
        try {
            const res = await httpClient.sendRequest<{ data: OpenAIModel[] }>({
                url: 'https://api.openai.com/v1/models',
                method: HttpMethod.GET,
                headers: {
                    'Authorization': `Bearer ${authConfig.apiKey}`,
                    'Content-Type': 'application/json',
                },
            })

            if (!res.body || !res.body.data) {
                process.stderr.write(`[OpenAIProvider] Invalid response: ${res.status} ${JSON.stringify(res.body)}\n`)
                return []
            }

            const { data } = res.body

            const openaiImageModels = [
                'gpt-image-1',
                'dall-e-3',
                'dall-e-2',
            ]

            // Filter for relevant models only (Chat, Completion, Image)
            // Exclude: whisper, tts, embeddings, babbage, davinci (legacy), etc. unless specifically requested
            const filteredModels = data.filter(model => {
                const id = model.id.toLowerCase()
                return id.startsWith('gpt-') || id.startsWith('o1-') || id.startsWith('dall-e')
            })

            return filteredModels.map((model: OpenAIModel) => ({
                id: model.id,
                name: model.id,
                type: openaiImageModels.includes(model.id) ? AIProviderModelType.IMAGE : AIProviderModelType.TEXT,
            }))
        }
        catch (error) {
            process.stderr.write(`[OpenAIProvider] Error listing models: ${error instanceof Error ? error.message : String(error)}\n`)
            return []
        }
    },
}

type OpenAIModel = {
    id: string
}
