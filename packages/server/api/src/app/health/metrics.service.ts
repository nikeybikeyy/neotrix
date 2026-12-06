import { FastifyBaseLogger } from 'fastify'

export interface AppMetrics {
  uptimeSeconds: number
  activeRuns: number
  totalRuns: number
  failedRuns: number
  memoryUsageMb: number
  memoryHeapMb: number
  cpuLoad: number[]
}

const counters = {
  startedAt: Date.now(),
  totalRuns: 0,
  failedRuns: 0,
  activeRuns: 0,
}

export const metricsCollector = {
  recordRunStart(): void {
    counters.totalRuns++
    counters.activeRuns++
  },
  recordRunEnd(success: boolean): void {
    counters.activeRuns = Math.max(0, counters.activeRuns - 1)
    if (!success) counters.failedRuns++
  },
  getMetrics(): AppMetrics {
    const mem = process.memoryUsage()
    return {
      uptimeSeconds: Math.floor((Date.now() - counters.startedAt) / 1000),
      activeRuns: counters.activeRuns,
      totalRuns: counters.totalRuns,
      failedRuns: counters.failedRuns,
      memoryUsageMb: Math.round(mem.rss / 1024 / 1024),
      memoryHeapMb: Math.round(mem.heapUsed / 1024 / 1024),
      cpuLoad: process.cpuUsage ? [Math.round(process.cpuUsage().user / 1000)] : [],
    }
  },
}
