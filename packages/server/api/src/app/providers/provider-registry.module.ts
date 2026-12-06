import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { providerRegistryController } from './provider-registry.controller'

export const providerRegistryModule: FastifyPluginAsyncTypebox = async (app) => {
    await app.register(providerRegistryController, { prefix: '/v1/providers' })
}
