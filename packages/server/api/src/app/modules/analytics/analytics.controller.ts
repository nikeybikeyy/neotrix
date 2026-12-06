import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess, verifyAgentOwnership } from '../../lib/security/rbac'
import { analyticsService } from './analytics-service'

export const analyticsController: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/analytics/agents/:id/performance', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ id: Type.String() }),
      querystring: Type.Object({ days: Type.Optional(Type.Number()) }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return analyticsService(request.log).getAgentPerformance(request.params.id, request.query.days ?? 7)
  })

  app.get('/analytics/workspace', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      querystring: Type.Object({ days: Type.Optional(Type.Number()) }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return analyticsService(request.log).getWorkspaceAnalytics(request.projectId!, request.query.days ?? 30)
  })
}
