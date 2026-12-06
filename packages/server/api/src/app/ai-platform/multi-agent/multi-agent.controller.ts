import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { multiAgentRuntime, type CoordinationState, type MessageType } from './multi-agent.service'

export const multiAgentController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.post('/ai/agents/runs', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      supervisorConfig: {
        name: string
        role: 'supervisor'
        model: string
        systemPrompt: string
        capabilities: string[]
        maxRetries: number
        timeoutMs: number
      }
      workerConfigs: Array<{
        name: string
        role: 'worker'
        model: string
        systemPrompt: string
        capabilities: string[]
        maxRetries: number
        timeoutMs: number
      }>
      initialTask: { description: string; input: string }
    }
    try {
      const state = await multiAgentRuntime(request.log).createRun(body)
      return reply.status(StatusCodes.CREATED).send(state)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create agent run'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/ai/agents/runs', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { status?: string }
    const status = query.status as CoordinationState['status'] | undefined
    const runs = await multiAgentRuntime(request.log).listRuns(status)
    return reply.status(StatusCodes.OK).send(runs)
  })

  fastify.get('/ai/agents/runs/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const run = await multiAgentRuntime(request.log).getRun(id)
    if (!run) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Run not found' })
    return reply.status(StatusCodes.OK).send(run)
  })

  fastify.post('/ai/agents/runs/:id/messages', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const body = request.body as {
      fromAgent: string
      toAgent: string
      type: string
      content: string
      taskId?: string
    }
    try {
      const message = await multiAgentRuntime(request.log).sendMessageToAgent({
        runId: id,
        fromAgent: body.fromAgent,
        toAgent: body.toAgent,
        type: body.type as MessageType,
        content: body.content,
        taskId: body.taskId,
      })
      return reply.status(StatusCodes.CREATED).send(message)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send message'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/ai/agents/runs/:id/messages', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const query = request.query as { agentId?: string }
    const messages = await multiAgentRuntime(request.log).getMessages(id, query.agentId)
    return reply.status(StatusCodes.OK).send(messages)
  })

  fastify.post('/ai/agents/runs/:id/reflect/:taskId', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id, taskId } = request.params as { id: string; taskId: string }
    try {
      const result = await multiAgentRuntime(request.log).reflectionLoop(id, taskId)
      return reply.status(StatusCodes.OK).send(result)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Reflection loop failed'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })
}
