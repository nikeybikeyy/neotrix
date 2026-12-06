import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess, verifyTaskOwnership } from '../../lib/security/rbac'
import { taskService, type TaskPriority, type TaskUpdateStatus } from './task-service'

export const taskController: FastifyPluginAsyncTypebox = async (app) => {
  app.post('/tasks', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: {
      body: Type.Object({
        agentId: Type.String(),
        title: Type.String(),
        description: Type.Optional(Type.String()),
        priority: Type.String(),
        dueDate: Type.Optional(Type.String()),
        inputData: Type.Optional(Type.Any()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return taskService(request.log).create({
      projectId: request.projectId!,
      agentId: request.body.agentId,
      title: request.body.title,
      description: request.body.description,
      priority: request.body.priority as 'LOW' | 'MEDIUM' | 'HIGH',
      dueDate: request.body.dueDate,
      inputData: request.body.inputData,
    })
  })

  app.get('/tasks', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      querystring: Type.Optional(Type.Object({
        agentId: Type.Optional(Type.String()),
      })),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const query = request.query ?? {}
    return taskService(request.log).list({
      projectId: request.projectId!,
      agentId: query.agentId,
    })
  })

  app.patch('/tasks/:taskId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ taskId: Type.String() }),
      body: Type.Partial(Type.Object({
        status: Type.String(),
        title: Type.String(),
        description: Type.Optional(Type.String()),
        priority: Type.String(),
        inputData: Type.Optional(Type.Any()),
        outputData: Type.Optional(Type.Any()),
        linkedRunId: Type.Optional(Type.String()),
      })),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyTaskOwnership(request.params.taskId, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return taskService(request.log).update({
      projectId: request.projectId!,
      taskId: request.params.taskId,
      status: request.body.status as TaskUpdateStatus,
      title: request.body.title,
      description: request.body.description,
      priority: request.body.priority as TaskPriority,
      inputData: request.body.inputData,
      outputData: request.body.outputData,
      linkedRunId: request.body.linkedRunId,
    })
  })

  app.delete('/tasks/:taskId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ taskId: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyTaskOwnership(request.params.taskId, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return taskService(request.log).delete(request.projectId!, request.params.taskId)
  })
}
