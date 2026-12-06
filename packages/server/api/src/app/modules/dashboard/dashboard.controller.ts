import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess, verifyAgentOwnership } from '../../lib/security/rbac'
import { dashboardService } from './dashboard-service'

export const dashboardController: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/dashboard/stats', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const stats = await dashboardService(request.log).getStats(request.projectId!)
    return { data: stats }
  })

  app.get('/agents/:id/dashboard/panels', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return dashboardService(request.log).getPanels(request.params.id)
  })

  app.post('/agents/:id/dashboard/panels', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ id: Type.String() }),
      body: Type.Array(Type.Object({
        panelType: Type.String(),
        position: Type.Number(),
        colSpan: Type.Number(),
        rowSpan: Type.Number(),
        enabled: Type.Boolean(),
        config: Type.Optional(Type.Any()),
      })),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return dashboardService(request.log).upsertPanels(request.params.id, request.body)
  })

  app.get('/agents/:id/dashboard/data', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return dashboardService(request.log).getAgentDashboardData(request.params.id)
  })

  app.patch('/agents/:id/dashboard/theme', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ id: Type.String() }),
      body: Type.Object({ theme: Type.String() }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return dashboardService(request.log).updateTheme(request.params.id, request.body.theme)
  })

  app.post('/agents/:id/dashboard/init', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    const { assignPanelsToAgent } = await import('./dashboard-panels.service')
    await assignPanelsToAgent(request.params.id)
    return { success: true }
  })
}
