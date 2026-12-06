import { FastifyPluginAsync } from 'fastify'
import { neotrixController } from './neotrix.controller'
import { recruitController } from './recruit.controller'
import { observabilityPlugin } from './observability'
import { neotrixV2Module } from '../modules/neotrix-v2.module'
import { createPrismaPlugin } from '../lib/prisma/prisma-service'
import { validateEnvironment } from '../lib/security/env-validator'

export const neotrixModule: FastifyPluginAsync = async (app) => {
    app.log.info('[NeoTrix] Engine online — registering all NeoTrix routes')

    // Validate environment on startup
    try {
        validateEnvironment(app.log)
    } catch (e) {
        app.log.error({ err: e }, '[NeoTrix] Environment validation failed — some features may be unavailable')
    }

    // Register Prisma client as a Fastify plugin
    await app.register(createPrismaPlugin())

    // 1. Register High-Level Observability Layer (must be before routes)
    await app.register(observabilityPlugin)

    // Legacy routes (v1) — will be deprecated as v2 modules mature
    await app.register(neotrixController, { prefix: '/v1/neotrix' })

    // Agent recruitment flow
    await app.register(recruitController, { prefix: '/v1/neotrix/recruit' })

    // v2 Domain-scoped modules (Prisma-native, RBAC-enabled)
    app.log.info('[NeoTrix-v2] Domain-scoped modules available at /v1/neotrix/*')
    await app.register(neotrixV2Module)
}

