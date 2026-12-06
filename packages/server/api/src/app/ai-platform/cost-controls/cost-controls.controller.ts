import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { costControlService } from './cost-controls.service'

export const costControlsController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.post('/ai/costs/budgets', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      name: string
      monthlyTokenQuota: number
      monthlyBudgetUsd: number
      scope?: 'user' | 'workspace'
      notifyAtPercent?: number
      hardCap?: boolean
    }
    const scopeId = request.principal?.platform?.id || request.projectId
    const budget = await costControlService(request.log).createBudget({
      scope: body.scope ?? 'workspace',
      scopeId,
      name: body.name,
      monthlyTokenQuota: body.monthlyTokenQuota,
      monthlyBudgetUsd: body.monthlyBudgetUsd,
      notifyAtPercent: body.notifyAtPercent,
      hardCap: body.hardCap,
    })
    return reply.status(StatusCodes.CREATED).send(budget)
  })

  fastify.get('/ai/costs/budgets', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { scope?: 'user' | 'workspace' }
    const scopeId = request.principal?.platform?.id || request.projectId
    const budgets = await costControlService(request.log).listBudgets(query.scope ?? 'workspace', scopeId)
    return reply.status(StatusCodes.OK).send(budgets)
  })

  fastify.get('/ai/costs/budgets/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const budget = await costControlService(request.log).getBudget(id)
    if (!budget) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Budget not found' })
    return reply.status(StatusCodes.OK).send(budget)
  })

  fastify.get('/ai/costs/budgets/:id/forecast', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const forecast = await costControlService(request.log).getForecast(id)
    if (!forecast) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Budget not found' })
    return reply.status(StatusCodes.OK).send(forecast)
  })

  fastify.get('/ai/costs/budgets/:id/alerts', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const query = request.query as { all?: string }
    const alerts = await costControlService(request.log).getAlerts(id, query.all === 'true')
    return reply.status(StatusCodes.OK).send(alerts)
  })

  fastify.post('/ai/costs/alerts/:id/acknowledge', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const result = await costControlService(request.log).acknowledgeAlert(id)
    return reply.status(StatusCodes.OK).send({ acknowledged: result })
  })

  fastify.get('/ai/costs/check', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { budgetId: string; tokens?: string; cost?: string }
    const tokens = parseInt(query.tokens || '0')
    const cost = parseFloat(query.cost || '0')
    const result = await costControlService(request.log).checkUsageAllowed(query.budgetId, tokens, cost)
    return reply.status(StatusCodes.OK).send(result)
  })
}
