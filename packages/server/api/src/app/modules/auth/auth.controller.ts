import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess } from '../../lib/security/rbac'

export const authController: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/activity', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      querystring: Type.Object({
        limit: Type.Optional(Type.Number({ default: 20 })),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const { neotrixService } = await import('../../neotrix/neotrix.service')
    const limit = request.query.limit ?? 20
    const activities = await neotrixService(request.log).listAllActivities({
      projectId: request.projectId!,
      limit,
    })
    return { data: { items: activities } }
  })

  app.get('/runs/failed', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      querystring: Type.Object({
        limit: Type.Optional(Type.Number({ default: 50 })),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const { agentExecutionService } = await import('../../modules/execution/execution-service')
    const runs = await agentExecutionService(request.log).getFailedRuns(request.query.limit)
    return { data: runs }
  })

  app.get('/approvals/pending', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const { neotrixService } = await import('../../neotrix/neotrix.service')
    const pending = await neotrixService(request.log).listApprovals({
      projectId: request.projectId!,
    })
    return pending
  })
}
