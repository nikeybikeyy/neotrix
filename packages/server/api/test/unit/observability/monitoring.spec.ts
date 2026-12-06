jest.mock('../../../src/app/observability/health.service', () => ({
    systemHealthService: jest.fn(),
}))

jest.mock('../../../src/app/observability/alert.service', () => ({
    alertService: jest.fn(),
}))

import { monitoringService } from '../../../src/app/observability/monitoring.service'
import { systemHealthService } from '../../../src/app/observability/health.service'
import { alertService } from '../../../src/app/observability/alert.service'

describe('MonitoringService', () => {
    let mockLog: any
    let monitor: ReturnType<typeof monitoringService>

    beforeEach(() => {
        jest.clearAllMocks()
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        ;(systemHealthService as jest.Mock).mockReturnValue({
            runAllChecks: jest.fn().mockResolvedValue({
                overall: 'healthy',
                checks: [{ name: 'database', status: 'healthy', latencyMs: 5, lastChecked: new Date() }],
                uptime: 3600,
                version: '0.74.3',
                timestamp: new Date(),
            }),
        })
        ;(alertService as jest.Mock).mockReturnValue({
            getAlerts: jest.fn().mockReturnValue([
                { id: 'a1', status: 'firing' },
                { id: 'a2', status: 'resolved' },
            ]),
        })
        monitor = monitoringService(mockLog)
    })

    describe('recordMetric', () => {
        it('should record a metric data point', () => {
            monitor.recordMetric('api.latency', 150, { endpoint: '/test' })
            const result = monitor.queryMetrics({ metric: 'api.latency' })
            expect(result.dataPoints.length).toBeGreaterThan(0)
            expect(result.dataPoints[0].value).toBe(150)
        })

        it('should support recordDuration with unit label', () => {
            monitor.recordDuration('db.query', 42, { query: 'SELECT' })
            const result = monitor.queryMetrics({ metric: 'db.query', aggregate: 'avg' })
            expect(result.dataPoints.length).toBeGreaterThan(0)
        })

        it('should support recordCount', () => {
            monitor.recordCount('requests.total')
            const result = monitor.queryMetrics({ metric: 'requests.total', aggregate: 'sum' })
            expect(result.dataPoints.length).toBeGreaterThan(0)
            expect(result.dataPoints[0].value).toBe(1)
        })

        it('should cap storage at 100k points with FIFO eviction', () => {
            for (let i = 0; i < 110000; i++) {
                monitor.recordMetric('load.test', i)
            }
            const result = monitor.queryMetrics({ metric: 'load.test', aggregate: 'count' })
            const totalCount = result.dataPoints.reduce((sum, dp) => sum + dp.value, 0)
            expect(totalCount).toBeLessThanOrEqual(100000)
        })
    })

    describe('queryMetrics', () => {
        it('should query metrics by name with avg aggregate', () => {
            monitor.recordMetric('cpu.usage', 50)
            monitor.recordMetric('cpu.usage', 70)
            monitor.recordMetric('cpu.usage', 90)

            const result = monitor.queryMetrics({ metric: 'cpu.usage', aggregate: 'avg' })
            expect(result.metric).toBe('cpu.usage')
            expect(result.dataPoints.length).toBeGreaterThan(0)
            expect(result.dataPoints[0].value).toBe(70)
        })

        it('should query with sum aggregate', () => {
            monitor.recordMetric('requests', 10)
            monitor.recordMetric('requests', 20)
            monitor.recordMetric('requests', 30)

            const result = monitor.queryMetrics({ metric: 'requests', aggregate: 'sum' })
            expect(result.dataPoints[0].value).toBe(60)
        })

        it('should query with count aggregate', () => {
            monitor.recordMetric('events', 1)
            monitor.recordMetric('events', 1)
            monitor.recordMetric('events', 1)

            const result = monitor.queryMetrics({ metric: 'events', aggregate: 'count' })
            expect(result.dataPoints[0].value).toBe(3)
        })

        it('should return empty for unknown metric', () => {
            const result = monitor.queryMetrics({ metric: 'nonexistent' })
            expect(result.dataPoints).toEqual([])
        })

        it('should filter by labels', () => {
            monitor.recordMetric('api.latency', 100, { endpoint: '/a' })
            monitor.recordMetric('api.latency', 200, { endpoint: '/b' })

            const result = monitor.queryMetrics({ metric: 'api.latency', labels: { endpoint: '/a' } })
            expect(result.dataPoints).toHaveLength(1)
            expect(result.dataPoints[0].value).toBe(100)
        })

        it('should filter by time range', () => {
            monitor.recordMetric('temp', 25)
            const since = new Date(Date.now() + 10000)
            const result = monitor.queryMetrics({ metric: 'temp', since })
            expect(result.dataPoints).toEqual([])
        })
    })

    describe('dashboards', () => {
        it('should create default dashboards on init', () => {
            const dashboards = monitor.listDashboards()
            expect(dashboards.length).toBeGreaterThanOrEqual(3)
            expect(dashboards.some(d => d.name === 'System Overview')).toBe(true)
            expect(dashboards.some(d => d.name === 'AI Usage')).toBe(true)
            expect(dashboards.some(d => d.name === 'Queue & Performance')).toBe(true)
        })

        it('should get a dashboard by id', () => {
            const dashboards = monitor.listDashboards()
            const first = dashboards[0]
            const found = monitor.getDashboard(first.id)
            expect(found).not.toBeNull()
            expect(found!.id).toBe(first.id)
        })

        it('should return null for unknown dashboard', () => {
            expect(monitor.getDashboard('no-such')).toBeNull()
        })
    })

    describe('startCollection / stopCollection', () => {
        beforeEach(() => {
            jest.useFakeTimers()
        })

        afterEach(() => {
            jest.useRealTimers()
        })

        it('should start and stop collection cycle', () => {
            monitor.startCollection(60000)
            monitor.stopCollection()
            expect(mockLog.info).toHaveBeenCalledWith('[Monitoring] Collection stopped')
        })

        it('should not start duplicate collection', () => {
            monitor.startCollection(60000)
            monitor.startCollection(30000)
            expect(mockLog.info).toHaveBeenCalledWith(expect.objectContaining({ intervalMs: 60000 }), '[Monitoring] Collection started')
            monitor.stopCollection()
        })
    })

    describe('getHealth / getAlertsOverview', () => {
        it('should delegate health check', async () => {
            const result = await monitor.getHealth()
            expect(result.overall).toBe('healthy')
        })

        it('should get alerts overview counts', async () => {
            const overview = await monitor.getAlertsOverview()
            expect(overview.firing).toBe(1)
            expect(overview.acknowledged).toBe(0)
            expect(overview.resolved).toBe(1)
        })
    })
})
