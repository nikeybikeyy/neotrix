import { AppSystemProp, networkUtils } from '@neotrix/server-shared'
import RateLimitPlugin from '@fastify/rate-limit'
import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import FastifyPlugin from 'fastify-plugin'
import { redisConnections } from '../../database/redis-connections'
import { system } from '../../helper/system/system'

export const rateLimitModule: FastifyPluginAsyncTypebox = FastifyPlugin(
    async (app) => {
        await app.register(RateLimitPlugin, {
            global: true,
            max: 200,
            timeWindow: '1 minute',
            keyGenerator: (req: any) => {
                if (req.principal?.workspaceId) {
                    return `workspace:${req.principal.workspaceId}`
                }
                return networkUtils.extractClientRealIp(req, system.get(AppSystemProp.CLIENT_REAL_IP_HEADER))
            },
            redis: await redisConnections.create(),
        })
    },
)

export const LLMRateLimitConfig = {
    config: {
        rateLimit: {
            max: 10,
            timeWindow: '1 minute',
            keyGenerator: (req: any) => req.principal?.workspaceId ? `workspace:${req.principal.workspaceId}` : (req.principal?.id || networkUtils.extractClientRealIp(req, system.get(AppSystemProp.CLIENT_REAL_IP_HEADER)))
        }
    }
}
