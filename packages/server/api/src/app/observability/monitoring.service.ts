import { FastifyBaseLogger } from 'fastify'
import { systemHealthService, type SystemHealth } from './health.service'
import { alertService } from './alert.service'

export interface MetricPoint {
  name: string
  value: number
  labels: Record<string, string>
  timestamp: Date
}

export interface TimeSeriesData {
  metric: string
  dataPoints: { timestamp: number; value: number }[]
  labels: Record<string, string>
}

export interface DashboardConfig {
  id: string
  name: string
  description: string
  panels: PanelConfig[]
  refreshInterval: number
}

export interface PanelConfig {
  id: string
  title: string
  type: 'line' | 'bar' | 'gauge' | 'table' | 'stat'
  metric: string
  query: Record<string, unknown>
  width: number
  height: number
}

export class MonitoringService {
  private metrics: MetricPoint[] = []
  private dashboards = new Map<string, DashboardConfig>()
  private log: FastifyBaseLogger
  private collectionInterval?: NodeJS.Timeout
  private health: typeof systemHealthService
  private alerts: typeof alertService

  constructor(log: FastifyBaseLogger) {
    this.log = log
    this.health = systemHealthService
    this.alerts = alertService
    this.initDefaultDashboards()
  }

  private initDefaultDashboards(): void {
    this.createDashboard({
      name: 'System Overview',
      description: 'Core system health and performance',
      panels: [
        { id: 'p1', title: 'Health Status', type: 'stat', metric: 'system.health', query: {}, width: 2, height: 1 },
        { id: 'p2', title: 'API Latency p95', type: 'line', metric: 'api.latency.p95', query: {}, width: 4, height: 2 },
        { id: 'p3', title: 'Error Rate', type: 'gauge', metric: 'api.error.rate', query: {}, width: 2, height: 1 },
      ],
      refreshInterval: 30,
    })

    this.createDashboard({
      name: 'AI Usage',
      description: 'AI agent and token usage metrics',
      panels: [
        { id: 'p4', title: 'Token Consumption', type: 'line', metric: 'ai.tokens.total', query: {}, width: 4, height: 2 },
        { id: 'p5', title: 'AI Cost (USD)', type: 'bar', metric: 'ai.cost.total', query: {}, width: 4, height: 2 },
        { id: 'p6', title: 'Agent Success Rate', type: 'gauge', metric: 'ai.agent.success_rate', query: {}, width: 2, height: 1 },
        { id: 'p7', title: 'Avg Latency', type: 'stat', metric: 'ai.latency.avg', query: {}, width: 2, height: 1 },
      ],
      refreshInterval: 60,
    })

    this.createDashboard({
      name: 'Queue & Performance',
      description: 'BullMQ queue and execution metrics',
      panels: [
        { id: 'p8', title: 'Queue Depth', type: 'line', metric: 'queue.depth', query: {}, width: 3, height: 2 },
        { id: 'p9', title: 'Jobs Completed', type: 'stat', metric: 'queue.completed', query: {}, width: 1, height: 1 },
        { id: 'p10', title: 'Job Failure Rate', type: 'gauge', metric: 'queue.failure_rate', query: {}, width: 2, height: 1 },
        { id: 'p11', title: 'Processing Time', type: 'line', metric: 'queue.processing_time', query: {}, width: 4, height: 2 },
      ],
      refreshInterval: 15,
    })
  }

  recordMetric(name: string, value: number, labels: Record<string, string> = {}): void {
    const point: MetricPoint = {
      name,
      value,
      labels,
      timestamp: new Date(),
    }
    this.metrics.push(point)

    if (this.metrics.length > 100000) {
      this.metrics.splice(0, 10000)
    }
  }

  recordDuration(name: string, durationMs: number, labels: Record<string, string> = {}): void {
    this.recordMetric(name, durationMs, { ...labels, unit: 'ms' })
  }

  recordCount(name: string, labels: Record<string, string> = {}): void {
    this.recordMetric(name, 1, labels)
  }

  queryMetrics(params: {
    metric: string
    since?: Date
    until?: Date
    aggregate?: 'avg' | 'sum' | 'count' | 'p95' | 'p99'
    labels?: Record<string, string>
  }): TimeSeriesData {
    const since = params.since ?? new Date(Date.now() - 3600000)
    const until = params.until ?? new Date()

    let filtered = this.metrics.filter(m =>
      m.name === params.metric &&
      m.timestamp >= since &&
      m.timestamp <= until
    )

    if (params.labels) {
      filtered = filtered.filter(m =>
        Object.entries(params.labels!).every(([k, v]) => m.labels[k] === v)
      )
    }

    if (filtered.length === 0) {
      return { metric: params.metric, dataPoints: [], labels: params.labels ?? {} }
    }

    const buckets = new Map<string, number[]>()
    for (const m of filtered) {
      const key = `${m.timestamp.getTime() - (m.timestamp.getTime() % 60000)}`
      const bucket = buckets.get(key) ?? []
      bucket.push(m.value)
      buckets.set(key, bucket)
    }

    const dataPoints: { timestamp: number; value: number }[] = []
    for (const [ts, values] of buckets) {
      let value: number
      switch (params.aggregate) {
        case 'sum':
          value = values.reduce((a, b) => a + b, 0)
          break
        case 'count':
          value = values.length
          break
        case 'p95': {
          const sorted = values.sort((a, b) => a - b)
          value = sorted[Math.ceil(sorted.length * 0.95) - 1]
          break
        }
        case 'p99': {
          const sorted = values.sort((a, b) => a - b)
          value = sorted[Math.ceil(sorted.length * 0.99) - 1]
          break
        }
        case 'avg':
        default:
          value = values.reduce((a, b) => a + b, 0) / values.length
      }
      dataPoints.push({ timestamp: parseInt(ts), value })
    }

    return {
      metric: params.metric,
      dataPoints: dataPoints.sort((a, b) => a.timestamp - b.timestamp),
      labels: params.labels ?? {},
    }
  }

  async getHealth(): Promise<SystemHealth> {
    return this.health(this.log).runAllChecks()
  }

  async getAlertsOverview(): Promise<{ firing: number; acknowledged: number; resolved: number }> {
    const all = this.alerts(this.log).getAlerts()
    return {
      firing: all.filter(a => a.status === 'firing').length,
      acknowledged: all.filter(a => a.status === 'acknowledged').length,
      resolved: all.filter(a => a.status === 'resolved').length,
    }
  }

  createDashboard(config: Omit<DashboardConfig, 'id'>): DashboardConfig {
    const dashboard: DashboardConfig = {
      ...config,
      id: `db_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    }
    this.dashboards.set(dashboard.id, dashboard)
    return dashboard
  }

  getDashboard(id: string): DashboardConfig | null {
    return this.dashboards.get(id) ?? null
  }

  listDashboards(): DashboardConfig[] {
    return [...this.dashboards.values()]
  }

  startCollection(intervalMs = 15000): void {
    if (this.collectionInterval) return

    this.collectionInterval = setInterval(async () => {
      try {
        const health = await this.getHealth()
        this.recordMetric('system.health', health.overall === 'healthy' ? 1 : 0)

        for (const check of health.checks) {
          this.recordMetric(`system.health.${check.name}`, check.status === 'healthy' ? 1 : 0, { component: check.name })
        }
      } catch (err) {
        this.log.error({ err }, '[Monitoring] Collection cycle failed')
      }
    }, intervalMs)

    this.log.info({ intervalMs }, '[Monitoring] Collection started')
  }

  stopCollection(): void {
    if (this.collectionInterval) {
      clearInterval(this.collectionInterval)
      this.collectionInterval = undefined
      this.log.info('[Monitoring] Collection stopped')
    }
  }
}

export const monitoringService = (log: FastifyBaseLogger) => new MonitoringService(log)
