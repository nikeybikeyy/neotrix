import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { onboardingService } from './onboarding.service'

export const onboardingController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get('/onboarding/wizard', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const userId = request.principal?.email || 'system'
    const wizard = onboardingService(request.log).getOrCreateWizard(userId)
    return reply.status(StatusCodes.OK).send(wizard)
  })

  fastify.put('/onboarding/wizard/steps/:stepId', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { stepId } = request.params as { stepId: string }
    const userId = request.principal?.email || 'system'
    try {
      const wizard = onboardingService(request.log).updateWizardStep(userId, stepId)
      return reply.status(StatusCodes.OK).send(wizard)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update wizard step'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/onboarding/samples/agents', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (_request, reply) => {
    const agents = onboardingService(_request.log).getSampleAgents()
    return reply.status(StatusCodes.OK).send(agents)
  })

  fastify.get('/onboarding/samples/workflows', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (_request, reply) => {
    const workflows = onboardingService(_request.log).getSampleWorkflows()
    return reply.status(StatusCodes.OK).send(workflows)
  })

  fastify.post('/onboarding/samples/agents/install/:agentId', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { agentId } = request.params as { agentId: string }
    const userId = request.principal?.email || 'system'
    const agent = onboardingService(request.log).installSampleAgent(userId, agentId)
    if (!agent) {
      return reply.status(StatusCodes.NOT_FOUND).send({ error: `Sample agent '${agentId}' not found` })
    }
    return reply.status(StatusCodes.OK).send(agent)
  })

  fastify.post('/onboarding/tour/:tourId/start', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { tourId } = request.params as { tourId: string }
    const userId = request.principal?.email || 'system'
    const tour = onboardingService(request.log).startGuidedTour(userId, tourId)
    return reply.status(StatusCodes.CREATED).send(tour)
  })

  fastify.post('/onboarding/tour/:tourId/steps/:stepId', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { tourId, stepId } = request.params as { tourId: string; stepId: string }
    const userId = request.principal?.email || 'system'
    try {
      const tour = onboardingService(request.log).completeTourStep(userId, tourId, stepId)
      return reply.status(StatusCodes.OK).send(tour)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to complete tour step'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/onboarding/progress', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const userId = request.principal?.email || 'system'
    const progress = onboardingService(request.log).getSetupProgress(userId)
    return reply.status(StatusCodes.OK).send(progress)
  })
}
