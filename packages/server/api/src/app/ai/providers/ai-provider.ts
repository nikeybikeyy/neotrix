import { AIProviderAuthConfig, AIProviderConfig, AIProviderModel } from '@neotrix/shared'

export type AIProviderStrategy<T extends AIProviderAuthConfig, C extends AIProviderConfig> = {
    name: string
    listModels(authConfig: T, config: C): Promise<AIProviderModel[]>
}
