import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { agentAnalyticsService } from './agent-analytics.service'

export const agentAnalyticsController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get('/ai/analytics/agents/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const query = request.query as { since?: string }
    const since = query.since ? new Date(query.since) : undefined
    const summary = await agentAnalyticsService(request.log).getAgentSummary(id, since)
    return reply.status(StatusCodes.OK).send(summary)
  })

  fastify.get('/ai/analytics/agents/:id/tokens', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const query = request.query as { since?: string }
    const since = query.since ? new Date(query.since) : undefined
    const tokens = await agentAnalyticsService(request.log).getTokenConsumption(id, since)
    return reply.status(StatusCodes.OK).send(tokens)
  })

  fastify.get('/ai/analytics/agents/:id/costs', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const query = request.query as { since?: string }
    const since = query.since ? new Date(query.since) : undefined
    const costs = await agentAnalyticsService(request.log).getCostMetrics(id, since)
    return reply.status(StatusCodes.OK).send(costs)
  })

  fastify.get('/ai/analytics/workspace', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { since?: string }
    const since = query.since ? new Date(query.since) : undefined
    const workspaceId = request.principal?.platform?.id || request.projectId
    const analytics = await agentAnalyticsService(request.log).getWorkspaceAnalytics(workspaceId, since)
    return reply.status(StatusCodes.OK).send(analytics)
  })

  fastify.post('/ai/analytics/record', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      agentId: string
      agentName: string
      status: 'success' | 'failure' | 'timeout' | 'error'
      latencyMs: number
      tokensUsed: number
      promptTokens?: number
      completionTokens?: number
      model: string
      error?: string
      taskType: string
    }
    const workspaceId = request.principal?.platform?.id || request.projectId
    const record = await agentAnalyticsService(request.log).recordExecution({
      ...body,
      workspaceId,
      startTime: new Date(),
      endTime: new Date(),
      promptTokens: body.promptTokens ?? 0,
      completionTokens: body.completionTokens ?? 0,
    })
    return reply.status(StatusCodes.CREATED).send(record)
  })

  fastify.get('/ai/analytics/executions/recent', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { limit?: string }
    const limit = parseInt(query.limit || '50')
    const executions = await agentAnalyticsService(request.log).getRecentExecutions(limit)
    return reply.status(StatusCodes.OK).send(executions)
  })
}
