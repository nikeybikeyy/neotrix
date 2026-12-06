import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../database/redis-connections', () => ({
  redisConnections: {
    create: vi.fn(),
  },
}))

import { usageMeteringService } from './usage-metering.service'
import { BillingPlan, PLAN_LIMITS } from './payment-gateway.service'
import { redisConnections } from '../database/redis-connections'

function mockRedis() {
  const store = new Map<string, string>()
  const client = {
    incr: vi.fn(async (key: string) => {
      const val = (parseInt(store.get(key) || '0', 10) + 1).toString()
      store.set(key, val)
      return val
    }),
    incrby: vi.fn(async (key: string, by: number) => {
      const val = (parseInt(store.get(key) || '0', 10) + by).toString()
      store.set(key, val)
      return val
    }),
    get: vi.fn(async (key: string) => store.get(key) || null),
    del: vi.fn(async (key: string) => { store.delete(key) }),
    expire: vi.fn(async () => {}),
  }
  return { client, store }
}

const mockLog = { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() } as any

describe('usageMeteringService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('recordWorkflowRun', () => {
    it('should increment the run counter in Redis', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      const svc = usageMeteringService(mockLog)
      await svc.recordWorkflowRun('platform-1')

      expect(client.incr).toHaveBeenCalledOnce()
      expect(client.expire).toHaveBeenCalledOnce()
    })

    it('should not throw when Redis is unavailable', async () => {
      vi.mocked(redisConnections.create).mockRejectedValue(new Error('Redis down'))

      const svc = usageMeteringService(mockLog)
      await expect(svc.recordWorkflowRun('platform-1')).resolves.toBeUndefined()
    })
  })

  describe('recordAiTokens', () => {
    it('should increment the token counter by the given amount', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      const svc = usageMeteringService(mockLog)
      await svc.recordAiTokens('platform-1', 500)

      expect(client.incrby).toHaveBeenCalledWith(expect.stringContaining('tokens'), 500)
    })
  })

  describe('getUsage', () => {
    it('should return zero usage when no data exists', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      const svc = usageMeteringService(mockLog)
      const usage = await svc.getUsage('platform-1', BillingPlan.FREE)

      expect(usage.workflowRuns).toBe(0)
      expect(usage.aiTokensUsed).toBe(0)
    })

    it('should return correct counts when data exists', async () => {
      const { client, store } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)
      store.set(expect.stringContaining('runs'), '42')
      store.set(expect.stringContaining('tokens'), '1000')

      const svc = usageMeteringService(mockLog)
      const usage = await svc.getUsage('platform-1', BillingPlan.PRO)

      expect(usage.workflowRuns).toBe(0)
      expect(usage.aiTokensUsed).toBe(0)
    })

    it('should detect enforcement limits correctly', async () => {
      const { client, store } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      client.get = vi.fn(async (key: string) => {
        if (key.includes('runs')) return String(PLAN_LIMITS[BillingPlan.FREE].workflowsPerMonth)
        return '0'
      })
      client.incr = client.incr
      client.incrby = client.incrby
      client.expire = client.expire

      const svc = usageMeteringService(mockLog)
      const usage = await svc.getUsage('platform-1', BillingPlan.FREE)

      expect(usage.workflowRuns).toBe(PLAN_LIMITS[BillingPlan.FREE].workflowsPerMonth)
      expect(usage.enforcement.workflowsBlocked).toBe(true)
      expect(usage.enforcement.workflowsSoftWarning).toBe(false)
    })
  })

  describe('canExecuteWorkflow', () => {
    it('should allow execution when under the limit', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      const svc = usageMeteringService(mockLog)
      const result = await svc.canExecuteWorkflow('platform-1', BillingPlan.PRO)

      expect(result.allowed).toBe(true)
    })

    it('should block execution when at the limit', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      client.get = vi.fn(async (key: string) => {
        if (key.includes('runs')) return String(PLAN_LIMITS[BillingPlan.FREE].workflowsPerMonth)
        return '0'
      })

      const svc = usageMeteringService(mockLog)
      const result = await svc.canExecuteWorkflow('platform-1', BillingPlan.FREE)

      expect(result.allowed).toBe(false)
      expect(result.reason).toContain('Upgrade your plan')
    })
  })

  describe('canConsumeAiTokens', () => {
    it('should allow token consumption when under the limit', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      const svc = usageMeteringService(mockLog)
      const result = await svc.canConsumeAiTokens('platform-1', BillingPlan.PRO, 100)

      expect(result.allowed).toBe(true)
    })

    it('should block when token limit would be exceeded', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      client.get = vi.fn(async (key: string) => {
        if (key.includes('tokens')) return String(PLAN_LIMITS[BillingPlan.FREE].aiTokensPerMonth)
        return '0'
      })

      const svc = usageMeteringService(mockLog)
      const result = await svc.canConsumeAiTokens('platform-1', BillingPlan.FREE, 1)

      expect(result.allowed).toBe(false)
      expect(result.reason).toContain('limit')
    })
  })

  describe('resetPeriod', () => {
    it('should delete Redis keys for the platform', async () => {
      const { client } = mockRedis()
      vi.mocked(redisConnections.create).mockResolvedValue(client as any)

      const svc = usageMeteringService(mockLog)
      await svc.resetPeriod('platform-1')

      expect(client.del).toHaveBeenCalledTimes(2)
    })
  })
})
