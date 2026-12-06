import { FastifyBaseLogger } from 'fastify'

export interface HealthCheckResult {
  name: string
  status: 'healthy' | 'degraded' | 'unhealthy'
  latencyMs: number
  error?: string
  lastChecked: Date
}

export type HealthComponent = 'database' | 'redis' | 'queue' | 'ai_provider' | 'storage' | 'websocket' | 'memory'

export interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'unhealthy'
  checks: HealthCheckResult[]
  uptime: number
  version: string
  timestamp: Date
}

export class SystemHealthService {
  private log: FastifyBaseLogger
  private startTime = Date.now()
  private version = process.env.NT_VERSION || '0.74.3'
  private checkHandlers = new Map<HealthComponent, () => Promise<boolean>>()

  constructor(log: FastifyBaseLogger) {
    this.log = log
  }

  registerCheck(component: HealthComponent, handler: () => Promise<boolean>): void {
    this.checkHandlers.set(component, handler)
    this.log.info({ component }, '[Health] Check handler registered')
  }

  async runAllChecks(): Promise<SystemHealth> {
    const checks: HealthCheckResult[] = []

    for (const [component, handler] of this.checkHandlers) {
      const check = await this.runSingleCheck(component, handler)
      checks.push(check)
    }

    if (this.checkHandlers.size === 0) {
      checks.push({
        name: 'system',
        status: 'healthy',
        latencyMs: 0,
        lastChecked: new Date(),
      })
    }

    const hasUnhealthy = checks.some(c => c.status === 'unhealthy')
    const hasDegraded = checks.some(c => c.status === 'degraded')

    const overall: SystemHealth['overall'] = hasUnhealthy ? 'unhealthy' : hasDegraded ? 'degraded' : 'healthy'

    return {
      overall,
      checks,
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      version: this.version,
      timestamp: new Date(),
    }
  }

  private async runSingleCheck(name: string, handler: () => Promise<boolean>): Promise<HealthCheckResult> {
    const startTime = Date.now()
    try {
      const healthy = await handler()
      return {
        name,
        status: healthy ? 'healthy' : 'degraded',
        latencyMs: Date.now() - startTime,
        lastChecked: new Date(),
      }
    } catch (err) {
      return {
        name,
        status: 'unhealthy',
        latencyMs: Date.now() - startTime,
        error: err instanceof Error ? err.message : 'Unknown error',
        lastChecked: new Date(),
      }
    }
  }

  async getUptime(): Promise<{ seconds: number; human: string }> {
    const seconds = Math.floor((Date.now() - this.startTime) / 1000)
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return {
      seconds,
      human: `${days}d ${hours}h ${minutes}m`,
    }
  }
}

export const systemHealthService = (log: FastifyBaseLogger) => new SystemHealthService(log)
