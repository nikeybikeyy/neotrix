import { FastifyBaseLogger } from 'fastify'
import { BillingPlan, PLAN_LIMITS } from './payment-gateway.service'
import { redisConnections } from '../database/redis-connections'

export interface UsageSnapshot {
  platformId: string
  period: string
  workflowRuns: number
  aiTokensUsed: number
  plan: BillingPlan
  limits: {
    workflowsPerMonth: number
    aiTokensPerMonth: number
  }
  enforcement: {
    workflowsBlocked: boolean
    aiTokensBlocked: boolean
    workflowsSoftWarning: boolean
    aiTokensSoftWarning: boolean
  }
}

function periodKey(platformId: string): string {
  const now = new Date()
  return `usage:${platformId}:${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function runCountKey(platformId: string): string {
  return `${periodKey(platformId)}:runs`
}

function tokenCountKey(platformId: string): string {
  return `${periodKey(platformId)}:tokens`
}

const REDIS_TTL_SECONDS = 32 * 24 * 60 * 60

export const usageMeteringService = (log: FastifyBaseLogger) => {
  let _redis: Awaited<ReturnType<typeof redisConnections.create>> | null = null

  async function redis(): Promise<Awaited<ReturnType<typeof redisConnections.create>>> {
    if (!_redis) {
      _redis = await redisConnections.create()
    }
    return _redis
  }

  return {
    async recordWorkflowRun(platformId: string): Promise<void> {
      try {
        const client = await redis()
        const key = runCountKey(platformId)
        await client.incr(key)
        await client.expire(key, REDIS_TTL_SECONDS)
        log.debug({ platformId }, '[UsageMetering] Workflow run recorded')
      } catch (e) {
        log.error({ err: e, platformId }, '[UsageMetering] Redis write failed, skipping count')
      }
    },

    async recordAiTokens(platformId: string, tokensUsed: number): Promise<void> {
      try {
        const client = await redis()
        const key = tokenCountKey(platformId)
        await client.incrby(key, tokensUsed)
        await client.expire(key, REDIS_TTL_SECONDS)
        log.debug({ platformId, tokens: tokensUsed }, '[UsageMetering] AI tokens recorded')
      } catch (e) {
        log.error({ err: e, platformId }, '[UsageMetering] Redis write failed, skipping count')
      }
    },

    async getUsage(platformId: string, plan: BillingPlan): Promise<UsageSnapshot> {
      let workflows = 0
      let aiTokens = 0

      try {
        const client = await redis()
        workflows = parseInt((await client.get(runCountKey(platformId))) || '0', 10)
        aiTokens = parseInt((await client.get(tokenCountKey(platformId))) || '0', 10)
      } catch (e) {
        log.warn({ err: e, platformId }, '[UsageMetering] Redis read failed, returning zero')
      }

      const limits = PLAN_LIMITS[plan]
      const workflowPct = limits.workflowsPerMonth === Infinity ? 0 : (workflows / limits.workflowsPerMonth) * 100
      const aiTokenPct = limits.aiTokensPerMonth === Infinity ? 0 : (aiTokens / limits.aiTokensPerMonth) * 100

      const now = new Date()
      const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

      return {
        platformId,
        period,
        workflowRuns: workflows,
        aiTokensUsed: aiTokens,
        plan,
        limits: {
          workflowsPerMonth: limits.workflowsPerMonth,
          aiTokensPerMonth: limits.aiTokensPerMonth,
        },
        enforcement: {
          workflowsBlocked: workflowPct >= 100,
          aiTokensBlocked: aiTokenPct >= 100,
          workflowsSoftWarning: workflowPct >= 80 && workflowPct < 100,
          aiTokensSoftWarning: aiTokenPct >= 80 && aiTokenPct < 100,
        },
      }
    },

    async canExecuteWorkflow(platformId: string, plan: BillingPlan): Promise<{ allowed: boolean; reason?: string }> {
      const usage = await this.getUsage(platformId, plan)

      if (usage.enforcement.workflowsBlocked) {
        return {
          allowed: false,
          reason: `Monthly workflow limit reached (${usage.workflowRuns}/${usage.limits.workflowsPerMonth}). Upgrade your plan to continue.`,
        }
      }

      return { allowed: true }
    },

    async canConsumeAiTokens(platformId: string, plan: BillingPlan, requestedTokens: number): Promise<{ allowed: boolean; reason?: string }> {
      const usage = await this.getUsage(platformId, plan)
      const projectedUsage = usage.aiTokensUsed + requestedTokens

      if (usage.limits.aiTokensPerMonth !== Infinity && projectedUsage > usage.limits.aiTokensPerMonth) {
        return {
          allowed: false,
          reason: `AI token limit would be exceeded (${usage.aiTokensUsed.toLocaleString()}/${usage.limits.aiTokensPerMonth.toLocaleString()} used).`,
        }
      }

      return { allowed: true }
    },

    async resetPeriod(platformId: string): Promise<void> {
      try {
        const client = await redis()
        await client.del(runCountKey(platformId))
        await client.del(tokenCountKey(platformId))
        log.info({ platformId }, '[UsageMetering] Period counters reset')
      } catch (e) {
        log.error({ err: e, platformId }, '[UsageMetering] Redis reset failed')
      }
    },
  }
}
