import { securityAccess } from '@neotrix/server-shared'
import { GetSystemHealthChecksResponse, PrincipalType } from '@neotrix/shared'
import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { StatusCodes } from 'http-status-codes'
import { healthStatusService } from './health.service'
import { metricsCollector } from './metrics.service'

export const healthModule: FastifyPluginAsyncTypebox = async (app) => {
    await app.register(healthController, { prefix: '/v1/health' })
}

const healthController: FastifyPluginAsyncTypebox = async (app) => {
    app.get(
        '/',
        {
            config: {
                security: securityAccess.public(),
            },
        },
        async (_request, reply) => {
            const svc = healthStatusService(app.log)
            const isHealthy = svc.isHealthy()
            const dbOk = await svc.checkDatabase()
            const redisOk = await svc.checkRedis()
            const allOk = isHealthy && dbOk && redisOk
            if (!allOk) {
                await reply.status(StatusCodes.SERVICE_UNAVAILABLE).send({
                    status: 'Unhealthy',
                    checks: { worker: isHealthy, database: dbOk, redis: redisOk },
                })
                return
            }
            await reply.status(StatusCodes.OK).send({ status: 'Healthy', checks: { worker: true, database: true, redis: true } })
        },
    ),
    app.get('/system', GetSystemHealthChecks, async (_request, reply) => {
        await reply.status(StatusCodes.OK).send(await healthStatusService(app.log).getSystemHealthChecks())
    }),
    app.get('/metrics', MetricsResponse, async (_request, reply) => {
        await reply.status(StatusCodes.OK).send(metricsCollector.getMetrics())
    }),
    app.post('/client-error', ClientErrorRequest, async (request, reply) => {
        request.log.warn({ clientError: request.body }, '[Client Error]')
        reply.status(StatusCodes.OK).send({ status: 'logged' })
    })
}

const MetricsResponse = {
    config: {
        security: securityAccess.public(),
    },
}

const GetSystemHealthChecks = {
    config: {
        security: securityAccess.platformAdminOnly([PrincipalType.USER]),
    },
    response: {
        200: {
            description: 'System health checks',
            type: GetSystemHealthChecksResponse,
        },
    },
}

const ClientErrorRequest = {
    config: {
        security: securityAccess.public(),
    },
    schema: {
        body: Type.Object({
            error: Type.Optional(Type.Object({
                message: Type.Optional(Type.String()),
                name: Type.Optional(Type.String()),
                stack: Type.Optional(Type.String()),
            })),
            componentStack: Type.Optional(Type.String()),
            url: Type.Optional(Type.String()),
            userAgent: Type.Optional(Type.String()),
        }),
    },
}
