import { systemHealthService } from '../../../src/app/observability/health.service'

describe('SystemHealthService', () => {
    let mockLog: any
    let health: ReturnType<typeof systemHealthService>

    beforeEach(() => {
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        health = systemHealthService(mockLog)
    })

    describe('registerCheck', () => {
        it('should register a health check handler', () => {
            const handler = jest.fn().mockResolvedValue(true)
            health.registerCheck('database', handler)
            expect(mockLog.info).toHaveBeenCalledWith(
                expect.objectContaining({ component: 'database' }),
                '[Health] Check handler registered',
            )
        })
    })

    describe('runAllChecks', () => {
        it('should report all healthy when all checks pass', async () => {
            health.registerCheck('database', jest.fn().mockResolvedValue(true))
            health.registerCheck('redis', jest.fn().mockResolvedValue(true))

            const result = await health.runAllChecks()

            expect(result.overall).toBe('healthy')
            expect(result.checks).toHaveLength(2)
            expect(result.checks.every(c => c.status === 'healthy')).toBe(true)
        })

        it('should report degraded when some checks fail', async () => {
            health.registerCheck('database', jest.fn().mockResolvedValue(true))
            health.registerCheck('redis', jest.fn().mockResolvedValue(false))

            const result = await health.runAllChecks()

            expect(result.overall).toBe('degraded')
            const redisCheck = result.checks.find(c => c.name === 'redis')
            expect(redisCheck!.status).toBe('degraded')
        })

        it('should report unhealthy when critical checks throw', async () => {
            health.registerCheck('database', jest.fn().mockRejectedValue(new Error('Connection refused')))
            health.registerCheck('redis', jest.fn().mockResolvedValue(true))

            const result = await health.runAllChecks()

            expect(result.overall).toBe('unhealthy')
            const dbCheck = result.checks.find(c => c.name === 'database')
            expect(dbCheck!.status).toBe('unhealthy')
            expect(dbCheck!.error).toBe('Connection refused')
        })

        it('should report healthy when no checks registered', async () => {
            const result = await health.runAllChecks()

            expect(result.overall).toBe('healthy')
            expect(result.checks).toHaveLength(1)
            expect(result.checks[0].name).toBe('system')
        })

        it('should include uptime in response', async () => {
            const result = await health.runAllChecks()
            expect(result.uptime).toBeGreaterThanOrEqual(0)
            expect(typeof result.uptime).toBe('number')
        })

        it('should include version and timestamp', async () => {
            const result = await health.runAllChecks()
            expect(result.version).toBeDefined()
            expect(result.timestamp).toBeInstanceOf(Date)
        })

        it('should capture error message from thrown non-Error', async () => {
            health.registerCheck('storage', jest.fn().mockRejectedValue('string error'))
            const result = await health.runAllChecks()
            const storageCheck = result.checks.find(c => c.name === 'storage')
            expect(storageCheck!.status).toBe('unhealthy')
            expect(storageCheck!.error).toBe('Unknown error')
        })
    })

    describe('getUptime', () => {
        it('should return uptime in seconds and human-readable format', async () => {
            const uptime = await health.getUptime()
            expect(uptime.seconds).toBeGreaterThanOrEqual(0)
            expect(uptime.human).toMatch(/\d+d \d+h \d+m/)
        })
    })
})
