/**
 * Usage Enforcement Middleware
 * 
 * Fastify preHandler hook that checks workflow and AI token limits
 * before allowing execution-related requests to proceed.
 * 
 * Applies to:
 * - POST /v1/flow-runs       (workflow execution)
 * - POST /v1/webhooks/:id     (webhook-triggered execution)
 * - POST /v1/neotrix/chat     (AI token consumption)
 */

import { FastifyRequest, FastifyReply } from 'fastify'
import { BillingPlan } from './payment-gateway.service'
import { usageMeteringService } from './usage-metering.service'

const ENFORCE_WORKFLOW_PATHS = [
  '/v1/flow-runs',
  '/v1/webhooks/',
]

const ENFORCE_AI_PATHS = [
  '/v1/neotrix/chat',
  '/v1/neotrix/suggest-nodes',
  '/v1/neotrix/debug-workflow',
]

export async function usageEnforcementMiddleware(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const url = request.url
  const method = request.method

  // Only enforce on POST requests to execution paths
  if (method !== 'POST') return

  const principal = request.principal
  if (!principal?.platform?.id) return

  const platformId = principal.platform.id
  const plan: BillingPlan = principal.platform.plan || BillingPlan.FREE
  const metering = usageMeteringService(request.log)

  // Check workflow execution limits
  const isWorkflowPath = ENFORCE_WORKFLOW_PATHS.some(p => url.startsWith(p))
  if (isWorkflowPath) {
    const check = await metering.canExecuteWorkflow(platformId, plan)
    if (!check.allowed) {
      request.log.warn({ platformId, plan }, '[Enforcement] Workflow limit reached')
      return reply.status(429).send({
        statusCode: 429,
        error: 'Usage Limit Exceeded',
        message: check.reason,
        upgradeUrl: '/billing',
      })
    }
    // Record the execution
    await metering.recordWorkflowRun(platformId)
  }

  // Check AI token limits
  const isAiPath = ENFORCE_AI_PATHS.some(p => url.startsWith(p))
  if (isAiPath) {
    const estimatedTokens = 500 // conservative estimate per request
    const check = await metering.canConsumeAiTokens(platformId, plan, estimatedTokens)
    if (!check.allowed) {
      request.log.warn({ platformId, plan }, '[Enforcement] AI token limit reached')
      return reply.status(429).send({
        statusCode: 429,
        error: 'AI Token Limit Exceeded',
        message: check.reason,
        upgradeUrl: '/billing',
      })
    }
    await metering.recordAiTokens(platformId, estimatedTokens)
  }
}
