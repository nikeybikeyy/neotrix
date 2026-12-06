import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess } from '../../lib/security/rbac'
import { memoryService } from './memory-service'

export const memoryController: FastifyPluginAsyncTypebox = async (app) => {
  app.post('/memory/ingest', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 30, timeWindow: '1 minute' },
    },
    schema: {
      body: Type.Object({
        agentId: Type.String(),
        content: Type.String(),
        type: Type.Optional(Type.Union([
          Type.Literal('EPISODIC'),
          Type.Literal('SEMANTIC'),
          Type.Literal('PROCEDURAL'),
          Type.Literal('WORKING'),
          Type.Literal('LEARNED'),
        ])),
        source: Type.Optional(Type.Union([
          Type.Literal('CONVERSATION'),
          Type.Literal('TASK'),
          Type.Literal('TOOL_RESULT'),
          Type.Literal('MANUAL'),
          Type.Literal('SYSTEM'),
        ])),
        tags: Type.Optional(Type.Array(Type.String())),
        importanceScore: Type.Optional(Type.Number()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const result = await memoryService(request.log).ingest({
      agentId: request.body.agentId,
      workspaceId: request.projectId!,
      userId: request.principal!.id,
      content: request.body.content,
      type: request.body.type || 'EPISODIC',
      source: request.body.source || 'CONVERSATION',
      tags: request.body.tags,
      importanceScore: request.body.importanceScore,
    })
    return { memoryId: result }
  })

  app.post('/memory/recall', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 30, timeWindow: '1 minute' },
    },
    schema: {
      body: Type.Object({
        agentId: Type.String(),
        query: Type.String(),
        topK: Type.Optional(Type.Number()),
        typeFilter: Type.Optional(Type.Array(Type.String())),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const memories = await memoryService(request.log).recall({
      agentId: request.body.agentId,
      query: request.body.query,
      topK: request.body.topK,
      typeFilter: request.body.typeFilter,
    })
    return { data: memories }
  })
}
