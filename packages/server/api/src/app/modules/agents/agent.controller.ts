import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess, verifyAgentOwnership } from '../../lib/security/rbac'
import { writeAuditLog } from '../../lib/security/audit-log'
import { agentService } from './services/agent-service'
import { CreateAgentSchema, UpdateAgentSchema } from './types/agent-types'

export const agentController: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/agents', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      querystring: Type.Object({
        status: Type.Optional(Type.String()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return agentService(request.log).list({
      workspaceId: request.projectId!,
      status: request.query.status,
    })
  })

  app.post('/agents', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: { body: CreateAgentSchema },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const agent = await agentService(request.log).create({
      ...request.body,
      workspaceId: request.projectId!,
      creatorId: request.principal!.id,
    })
    await writeAuditLog(request, {
      action: 'agent.create',
      resourceType: 'agent',
      resourceId: agent.id,
    })
    return agent
  })

  app.get('/agents/:id', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return agentService(request.log).getById(request.params.id, request.projectId!)
  })

  app.patch('/agents/:id', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 30, timeWindow: '1 minute' },
    },
    schema: {
      params: Type.Object({ id: Type.String() }),
      body: UpdateAgentSchema,
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    const updated = await agentService(request.log).update(request.params.id, request.projectId!, request.body)
    await writeAuditLog(request, {
      action: 'agent.update',
      resourceType: 'agent',
      resourceId: request.params.id,
    })
    return updated
  })

  app.delete('/agents/:id', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    await agentService(request.log).delete(request.params.id, request.projectId!)
    await writeAuditLog(request, {
      action: 'agent.delete',
      resourceType: 'agent',
      resourceId: request.params.id,
    })
    return { success: true }
  })

  app.get('/agents/:id/runs', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ id: Type.String() }),
      querystring: Type.Object({
        limit: Type.Optional(Type.Number({ default: 20 })),
        cursor: Type.Optional(Type.String()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    const { agentExecutionService } = await import('../../modules/execution/execution-service')
    const runs = await agentExecutionService(request.log).listRuns({
      agentId: request.params.id,
      limit: request.query.limit ?? 20,
    })
    return { data: runs }
  })
}
