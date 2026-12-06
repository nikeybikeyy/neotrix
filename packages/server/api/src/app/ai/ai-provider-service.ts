import {
    NeoTrixError, NeoTrixProviderAuthConfig, AIProviderAuthConfig, AIProviderModel, AIProviderName, AIProviderWithoutSensitiveData,
    ntId,
    CreateAIProviderRequest,
    ErrorCode,
    GetProviderConfigResponse,
    isNil,
    PlatformId,
    UpdateAIProviderRequest,
} from '@neotrix/shared'
import dayjs from 'dayjs'
import { FastifyBaseLogger } from 'fastify'
import cron from 'node-cron'
import { In } from 'typeorm'
import { repoFactory } from '../core/db/repo-factory'
import { openRouterApi } from '../ee/platform/platform-plan/openrouter/openrouter-api'
import { platformPlanService } from '../ee/platform/platform-plan/platform-plan.service'
import { flagService } from '../flags/flag.service'
import { encryptUtils } from '../helper/encryption'
import { SystemJobName } from '../helper/system-jobs/common'
import { systemJobsSchedule } from '../helper/system-jobs/system-job'
import { AIProviderEntity, AIProviderSchema } from './ai-provider-entity'
import { aiProviders } from './providers'

const aiProviderRepo = repoFactory<AIProviderSchema>(AIProviderEntity)

const modelsCache = new Map<string, AIProviderModel[]>()

export const aiProviderService = (log: FastifyBaseLogger) => ({
    async setup(): Promise<void> {
        cron.schedule('0 0 * * *', () => {
            log.info('Clearing AI provider models cache')
            modelsCache.clear()
        })
    },

    async listProviders(platformId: PlatformId): Promise<AIProviderWithoutSensitiveData[]> {
        const NeoTrixExists = await aiProviderRepo().existsBy({
            platformId,
            provider: AIProviderName.NeoTrix,
        })

        if (flagService.aiCreditsEnabled() && !NeoTrixExists) {
            await aiProviderRepo().save({
                id: ntId(),
                auth: await encryptUtils.encryptObject({}),
                config: {},
                provider: AIProviderName.NeoTrix,
                displayName: 'NeoTrix',
                platformId,
            })
        }
        const configuredProviders = await aiProviderRepo().findBy({ platformId })

        const formattedProviders: AIProviderWithoutSensitiveData[] = await Promise.all(configuredProviders.map(async p => {
            return {
                id: p.id,
                name: p.displayName,
                provider: p.provider,
                config: p.config,
            }
        }))
        return formattedProviders
    },

    async listModels(platformId: PlatformId, provider: AIProviderName): Promise<AIProviderModel[]> {
        const { config, auth } = await this.getConfigOrThrow({ platformId, provider })

        const cacheKey = `${provider}-${auth.apiKey}`
        if (modelsCache.has(cacheKey) && !('models' in config)) {
            return modelsCache.get(cacheKey)!
        }

        let data: any = null
        let attempt = 0
        const MAX_RETRIES = 3
        while (attempt < MAX_RETRIES) {
            try {
                // Implements an explicit 10s strict timeout to prevent stalled requests
                data = await Promise.race([
                    aiProviders[provider].listModels(auth, config),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('AI Provider Request Timeout')), 10000))
                ])
                break
            } catch (err: any) {
                attempt++
                if (attempt >= MAX_RETRIES) {
                    throw new NeoTrixError({
                        code: ErrorCode.VALIDATION,
                        params: { message: `AI Provider completely failed after ${MAX_RETRIES} attempts. Error: ${err.message}` }
                    })
                }
                log.warn({ provider, error: err.message }, 'AI Provider connection failed, retrying in background...')
                await new Promise(res => setTimeout(res, 1000 * attempt))
            }
        }

        modelsCache.set(cacheKey, data.map((model: { id: string, name: string, type: string }) => ({
            id: model.id,
            name: model.name,
            type: model.type,
        })))

        return modelsCache.get(cacheKey)!
    },

    async create(platformId: PlatformId, request: CreateAIProviderRequest): Promise<void> {
        await aiProviderRepo().save({
            id: ntId(),
            auth: await encryptUtils.encryptObject(request.auth),
            config: request.config,
            provider: request.provider,
            displayName: request.displayName,
            platformId,
        })
    },
    async update(platformId: PlatformId, providerId: string, request: UpdateAIProviderRequest): Promise<void> {
        const aiProvider = await aiProviderRepo().findOneBy({
            platformId,
            id: providerId,
        })
        if (isNil(aiProvider) || aiProvider.provider === AIProviderName.NeoTrix) {
            throw new NeoTrixError({
                code: ErrorCode.ENTITY_NOT_FOUND,
                params: { entityId: providerId, entityType: 'AIProvider' },
            })
        }

        await aiProviderRepo().upsert({
            id: providerId ?? ntId(),
            auth: await encryptUtils.encryptObject(request.auth),
            config: request.config,
            provider: aiProvider.provider,
            displayName: request.displayName,
            platformId,
        }, ['id'])
    },

    async delete(platformId: PlatformId, providerId: string): Promise<void> {
        await aiProviderRepo().delete({
            platformId,
            id: providerId,
        })
    },
    async getConfigOrThrow({ platformId, provider }: GetOrCreateNeoTrixConfigResponse): Promise<GetProviderConfigResponse> {
        const aiProvider = await aiProviderRepo().findOneBy({
            platformId,
            provider,
        })
        if (isNil(aiProvider)) {
            throw new NeoTrixError({
                code: ErrorCode.ENTITY_NOT_FOUND,
                params: {
                    entityId: provider,
                    entityType: 'AIProvider',
                },
            })
        }

        let auth = await encryptUtils.decryptObject<AIProviderAuthConfig>(aiProvider.auth)

        if (aiProvider.provider === AIProviderName.NeoTrix) {
            const doesHaveKeys = !isNil(auth) && !isNil(auth.apiKey) && auth.apiKey !== ''
            if (!doesHaveKeys) {
                const { auth: NeoTrixAuth } = await enrichWithKeysIfNeeded(aiProvider, platformId, log)

                auth = NeoTrixAuth
            }

            await systemJobsSchedule(log).upsertJob({
                job: {
                    name: SystemJobName.AI_CREDIT_UPDATE_CHECK,
                    data: { apiKeyHash: (auth as NeoTrixProviderAuthConfig).apiKeyHash, platformId },
                },
                schedule: {
                    type: 'one-time',
                    date: dayjs(),
                },
            })
        }
        
        
        return { provider: aiProvider.provider, auth, config: aiProvider.config }
    },
    async getNeoTrixProviderIfEnriched(platformId: PlatformId): Promise<NeoTrixProviderAuthConfig | null> {
        const aiProvider = await aiProviderRepo().findOneBy({
            platformId,
            provider: AIProviderName.NeoTrix,
        })
        if (isNil(aiProvider)) {
            return null
        }
        const doesHaveKeys = await doesNeoTrixProviderHasKeys(aiProvider)
        if (!doesHaveKeys) {
            return null
        }
        const { auth } = await this.getConfigOrThrow({ platformId, provider: aiProvider.provider })

        return auth as NeoTrixProviderAuthConfig
    },

    async getOrCreateNeoTrixProviderAuthConfig(platformId: PlatformId): Promise<NeoTrixProviderAuthConfig> {
        const aiProvider = await aiProviderRepo().findOneBy({
            platformId,
            provider: AIProviderName.NeoTrix,
        })
        if (isNil(aiProvider)) {
            await aiProviderRepo().save({
                id: ntId(),
                auth: await encryptUtils.encryptObject({}),
                config: {},
                provider: AIProviderName.NeoTrix,
                displayName: 'NeoTrix',
                platformId,
            })
        }

        const { auth } = await this.getConfigOrThrow({ platformId, provider: AIProviderName.NeoTrix })
        return auth as NeoTrixProviderAuthConfig
    },

    async getAllNeoTrixProvidersConfigs(platformIds?: string[]): Promise<{ [platformId: string]: NeoTrixProviderAuthConfig }> {
        const aiProviders = await aiProviderRepo().find({
            where: {
                provider: AIProviderName.NeoTrix,
                platformId: platformIds?.length ? In(platformIds) : undefined,
            },
        })

        const result: { [platformId: string]: NeoTrixProviderAuthConfig } = {}
        for (const aiProvider of aiProviders) {
            const hasKeys = await doesNeoTrixProviderHasKeys(aiProvider)
            if (!hasKeys) continue

            result[aiProvider.platformId] = await encryptUtils.decryptObject<NeoTrixProviderAuthConfig>(aiProvider.auth)
        }

        return result
    },
})

type GetOrCreateNeoTrixConfigResponse = {
    platformId: PlatformId
    provider: AIProviderName
}

async function enrichWithKeysIfNeeded(aiProvider: AIProviderSchema, platformId: PlatformId, log: FastifyBaseLogger): Promise<GetProviderConfigResponse> {
    const platformPlan = await platformPlanService(log).getOrCreateForPlatform(platformId)
    const limit = platformPlan.includedAiCredits / 1000
    const { key, data } = await openRouterApi.createKey({
        name: `Platform ${platformId}`, 
        limit,
    })
    const rawAuth: NeoTrixProviderAuthConfig = { apiKey: key, apiKeyHash: data.hash }
    const savedAiProvider = await aiProviderRepo().save({
        id: aiProvider.id,
        platformId,
        provider: AIProviderName.NeoTrix,
        displayName: 'NeoTrix',
        config: {},
        auth: await encryptUtils.encryptObject(rawAuth),
    })
    await platformPlanService(log).update({
        platformId,
        lastFreeAiCreditsRenewalDate: new Date().toISOString(),
    })
    return { provider: savedAiProvider.provider, auth: rawAuth, config: savedAiProvider.config }
}


async function doesNeoTrixProviderHasKeys(aiProvider: AIProviderSchema): Promise<boolean> {
    if (isNil(aiProvider) || isNil(aiProvider.auth)) {
        return false
    }
    const decryptedAuth = await encryptUtils.decryptObject<NeoTrixProviderAuthConfig>(aiProvider.auth)
    return !isNil(decryptedAuth) && !isNil(decryptedAuth.apiKey) && decryptedAuth.apiKey !== ''
}
