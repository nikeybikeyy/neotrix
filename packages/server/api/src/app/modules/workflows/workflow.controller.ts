import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess } from '../../lib/security/rbac'
import { workflowService } from './workflow-service'

export const workflowController: FastifyPluginAsyncTypebox = async (app) => {
  app.post('/workflows/:workflowId/trigger', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: {
      params: Type.Object({ workflowId: Type.String() }),
      body: Type.Unknown(),
    },
  }, async (request, reply) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    const result = await workflowService(request.log).triggerWorkflow(
      request.projectId!,
      request.principal!.id,
      request.params.workflowId,
      request.body || {},
    )
    return reply.status(202).send(result)
  })

  app.get('/workflows/runs/:runId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ runId: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return workflowService(request.log).getRun(request.projectId!, request.params.runId)
  })

  app.get('/agents/:id/workflows', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return workflowService(request.log).listAgentWorkflows(request.projectId!, request.params.id)
  })

  app.post('/generate', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: { body: Type.Object({ prompt: Type.String() }) },
  }, async (request, reply) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    reply.raw.setHeader('Content-Type', 'text/event-stream')
    reply.raw.setHeader('Cache-Control', 'no-cache')
    reply.raw.setHeader('Connection', 'keep-alive')

    const sendProgress = (stage: string, message: string) => {
      reply.raw.write(`data: ${JSON.stringify({ type: 'progress', stage, message })}\n\n`)
    }

    try {
      sendProgress('analyzing', 'Understanding your intent...')
      await new Promise(r => setTimeout(r, 300))
      sendProgress('planning', 'Planning flow architecture...')

      const { neotrixService } = await import('../../neotrix/neotrix.service')
      const result = await neotrixService(request.log).generateWorkflow({
        projectId: request.projectId!,
        userId: request.principal!.id,
        prompt: request.body.prompt,
      })

      sendProgress('generating', `Generated ${result.nodeCount} nodes...`)
      await new Promise(r => setTimeout(r, 200))
      sendProgress('ready', 'Workflow ready!')

      reply.raw.write(`data: ${JSON.stringify({ type: 'result', ...result })}\n\n`)
      reply.raw.write(`data: [DONE]\n\n`)
      reply.raw.end()
    } catch (error: any) {
      request.log.error({ error: error.message }, '[Workflow] Generation endpoint error')
      reply.raw.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`)
      reply.raw.write(`data: [DONE]\n\n`)
      reply.raw.end()
    }
  })

  app.post('/suggest-nodes', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: { body: Type.Object({ workflowId: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return workflowService(request.log).suggestNodes(request.projectId!, request.body.workflowId)
  })

  app.post('/debug-workflow', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: {
      body: Type.Object({
        workflowId: Type.String(),
        errorMessage: Type.Optional(Type.String()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return workflowService(request.log).debugWorkflow(
      request.projectId!,
      request.body.workflowId,
      request.body.errorMessage,
    )
  })

  app.post('/explain-node', {
    config: {
      security: securityAccess.project([PrincipalType.USER]),
      rateLimit: { max: 20, timeWindow: '1 minute' },
    },
    schema: {
      body: Type.Object({
        workflowId: Type.String(),
        nodeId: Type.String(),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return workflowService(request.log).explainNode(request.projectId!, request.body.workflowId, request.body.nodeId)
  })
}
