import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { systemHealthService } from './health.service'
import { alertService, type AlertStatus } from './alert.service'
import { monitoringService } from './monitoring.service'
import { getMetrics, getMetricsContentType } from './prometheus-exporter'

export const observabilityController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get('/v1/metrics', {
    config: { security: securityAccess.public() },
  }, async (_request, reply) => {
    const metrics = await getMetrics()
    return reply.header('Content-Type', getMetricsContentType()).status(StatusCodes.OK).send(metrics)
  })

  fastify.get('/observability/health', {
    config: { security: securityAccess.public() },
  }, async (_request, reply) => {
    const health = await systemHealthService(_request.log).runAllChecks()
    const statusCode = health.overall === 'healthy' ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE
    return reply.status(statusCode).send(health)
  })

  fastify.get('/observability/health/uptime', {
    config: { security: securityAccess.public() },
  }, async (_request, reply) => {
    const uptime = await systemHealthService(_request.log).getUptime()
    return reply.status(StatusCodes.OK).send(uptime)
  })

  fastify.post('/observability/alerts/rules', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      name: string
      description: string
      metric: string
      condition: 'gt' | 'lt' | 'eq' | 'gte' | 'lte'
      threshold: number
      duration: number
      severity: 'critical' | 'warning' | 'info'
    }
    const rule = alertService(request.log).createRule({
      ...body,
      channels: ['log'],
      enabled: true,
    })
    return reply.status(StatusCodes.CREATED).send(rule)
  })

  fastify.get('/observability/alerts/rules', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const rules = alertService(request.log).listRules()
    return reply.status(StatusCodes.OK).send(rules)
  })

  fastify.delete('/observability/alerts/rules/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const deleted = alertService(request.log).deleteRule(id)
    return reply.status(deleted ? StatusCodes.OK : StatusCodes.NOT_FOUND).send({ deleted })
  })

  fastify.get('/observability/alerts/events', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { ruleId?: string; status?: string }
    const events = alertService(request.log).getAlerts(query.ruleId, query.status as AlertStatus | undefined)
    return reply.status(StatusCodes.OK).send(events)
  })

  fastify.post('/observability/alerts/events/:id/acknowledge', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const acknowledged = await alertService(request.log).acknowledgeAlert(id, request.principal?.email)
    return reply.status(StatusCodes.OK).send({ acknowledged })
  })

  fastify.post('/observability/alerts/events/:id/resolve', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const resolved = await alertService(request.log).resolveAlert(id)
    return reply.status(StatusCodes.OK).send({ resolved })
  })

  fastify.post('/observability/metrics', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as { name: string; value: number; labels?: Record<string, string> }
    monitoringService(request.log).recordMetric(body.name, body.value, body.labels)
    return reply.status(StatusCodes.ACCEPTED).send({ recorded: true })
  })

  fastify.get('/observability/metrics/query', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as {
      metric: string
      since?: string
      until?: string
      aggregate?: string
      labels?: string
    }
    const data = monitoringService(request.log).queryMetrics({
      metric: query.metric,
      since: query.since ? new Date(query.since) : undefined,
      until: query.until ? new Date(query.until) : undefined,
      aggregate: query.aggregate as 'avg' | 'sum' | 'count' | 'p95' | 'p99' | undefined,
    })
    return reply.status(StatusCodes.OK).send(data)
  })

  fastify.get('/observability/monitoring/health', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const health = await monitoringService(request.log).getHealth()
    const alerts = await monitoringService(request.log).getAlertsOverview()
    return reply.status(StatusCodes.OK).send({ health, alerts })
  })

  fastify.get('/observability/dashboards', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const dashboards = monitoringService(request.log).listDashboards()
    return reply.status(StatusCodes.OK).send(dashboards)
  })

  fastify.get('/observability/dashboards/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const dashboard = monitoringService(request.log).getDashboard(id)
    if (!dashboard) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Dashboard not found' })
    return reply.status(StatusCodes.OK).send(dashboard)
  })
}
