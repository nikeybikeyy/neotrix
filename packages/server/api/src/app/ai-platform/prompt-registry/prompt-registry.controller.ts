import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { promptRegistryService } from './prompt-registry.service'

export const promptRegistryController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.post('/ai/prompts', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      key: string
      name: string
      description: string
      content: string
      variables: string[]
      template: string
      model: string
      temperature?: number
      maxTokens?: number
      tags?: string[]
    }
    const workspaceId = request.principal?.platform?.id || request.projectId
    const createdBy = request.principal?.email || 'system'
    const registry = promptRegistryService(request.log)
    try {
      const prompt = await registry.createPrompt({ ...body, workspaceId, createdBy })
      return reply.status(StatusCodes.CREATED).send(prompt)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create prompt'
      return reply.status(StatusCodes.CONFLICT).send({ error: message })
    }
  })

  fastify.get('/ai/prompts', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { tags?: string }
    const workspaceId = request.principal?.platform?.id || request.projectId
    const tags = query.tags ? query.tags.split(',') : undefined
    const prompts = await promptRegistryService(request.log).listPrompts(workspaceId, tags)
    return reply.status(StatusCodes.OK).send(prompts)
  })

  fastify.get('/ai/prompts/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const prompt = await promptRegistryService(request.log).findById(id)
    if (!prompt) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Prompt not found' })
    return reply.status(StatusCodes.OK).send(prompt)
  })

  fastify.post('/ai/prompts/:id/versions', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const body = request.body as {
      content: string
      variables: string[]
      template: string
      model: string
      temperature?: number
      maxTokens?: number
      reason?: string
    }
    const createdBy = request.principal?.email || 'system'
    try {
      const prompt = await promptRegistryService(request.log).createVersion({ ...body, promptId: id, createdBy })
      return reply.status(StatusCodes.CREATED).send(prompt)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create version'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/ai/prompts/:id/versions', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const versions = await promptRegistryService(request.log).listVersions(id)
    return reply.status(StatusCodes.OK).send(versions)
  })

  fastify.get('/ai/prompts/:id/versions/:version', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id, version } = request.params as { id: string; version: string }
    const prompt = await promptRegistryService(request.log).getVersion(id, parseInt(version))
    if (!prompt) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Version not found' })
    return reply.status(StatusCodes.OK).send(prompt)
  })

  fastify.post('/ai/prompts/:id/rollback/:version', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id, version } = request.params as { id: string; version: string }
    const body = request.body as { reason?: string }
    const performedBy = request.principal?.email || 'system'
    try {
      const prompt = await promptRegistryService(request.log).rollback({
        promptId: id, targetVersion: parseInt(version), performedBy, reason: body.reason,
      })
      return reply.status(StatusCodes.OK).send(prompt)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Rollback failed'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/ai/prompts/:id/audit', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const auditLog = await promptRegistryService(request.log).getAuditLog(id)
    return reply.status(StatusCodes.OK).send(auditLog)
  })
}
