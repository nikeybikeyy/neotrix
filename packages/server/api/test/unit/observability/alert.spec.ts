import { alertService } from '../../../src/app/observability/alert.service'

describe('AlertService', () => {
    let mockLog: any
    let alerts: ReturnType<typeof alertService>

    beforeEach(() => {
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        alerts = alertService(mockLog)
    })

    describe('createRule', () => {
        it('should create an alert rule', () => {
            const rule = alerts.createRule({
                name: 'High Error Rate',
                description: 'Trigger when error rate exceeds 5%',
                metric: 'api.error.rate',
                condition: 'gt',
                threshold: 5,
                duration: 60,
                severity: 'critical',
                channels: ['log'],
                enabled: true,
            })

            expect(rule.id).toMatch(/^rule_/)
            expect(rule.name).toBe('High Error Rate')
            expect(rule.enabled).toBe(true)
        })
    })

    describe('evaluateMetric', () => {
        it('should fire alert when condition is met', async () => {
            alerts.createRule({
                name: 'High Latency',
                description: 'Latency above 1000ms',
                metric: 'api.latency',
                condition: 'gt',
                threshold: 1000,
                duration: 30,
                severity: 'warning',
                channels: ['log'],
                enabled: true,
            })

            await alerts.evaluateMetric('api.latency', 1500)

            const fired = alerts.getAlerts()
            expect(fired).toHaveLength(1)
            expect(fired[0].status).toBe('firing')
            expect(fired[0].value).toBe(1500)
        })

        it('should not fire alert when condition is not met', async () => {
            alerts.createRule({
                name: 'High Latency',
                description: 'Latency above 1000ms',
                metric: 'api.latency',
                condition: 'gt',
                threshold: 1000,
                duration: 30,
                severity: 'warning',
                channels: ['log'],
                enabled: true,
            })

            await alerts.evaluateMetric('api.latency', 500)

            expect(alerts.getAlerts()).toHaveLength(0)
        })

        it('should not fire alert for disabled rules', async () => {
            alerts.createRule({
                name: 'Disabled Rule',
                description: 'Should not fire',
                metric: 'test.metric',
                condition: 'gt',
                threshold: 0,
                duration: 10,
                severity: 'info',
                channels: ['log'],
                enabled: false,
            })

            await alerts.evaluateMetric('test.metric', 100)

            expect(alerts.getAlerts()).toHaveLength(0)
        })

        it('should deduplicate firing alerts', async () => {
            alerts.createRule({
                name: 'CPU',
                description: 'High CPU',
                metric: 'cpu.usage',
                condition: 'gt',
                threshold: 90,
                duration: 10,
                severity: 'critical',
                channels: ['log'],
                enabled: true,
            })

            await alerts.evaluateMetric('cpu.usage', 95)
            await alerts.evaluateMetric('cpu.usage', 96)

            const firing = alerts.getAlerts(undefined, 'firing')
            expect(firing).toHaveLength(1)
        })

        it('should handle multiple conditions', async () => {
            alerts.createRule({
                name: 'Rule LT',
                description: '',
                metric: 'm1',
                condition: 'lt',
                threshold: 10,
                duration: 0,
                severity: 'info',
                channels: [],
                enabled: true,
            })
            alerts.createRule({
                name: 'Rule GTE',
                description: '',
                metric: 'm1',
                condition: 'gte',
                threshold: 50,
                duration: 0,
                severity: 'info',
                channels: [],
                enabled: true,
            })

            await alerts.evaluateMetric('m1', 5)
            await alerts.evaluateMetric('m1', 60)

            expect(alerts.getAlerts()).toHaveLength(2)
        })
    })

    describe('acknowledgeAlert', () => {
        it('should acknowledge a firing alert', async () => {
            alerts.createRule({
                name: 'Test', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: ['log'], enabled: true,
            })
            await alerts.evaluateMetric('m', 1)

            const alertId = alerts.getAlerts()[0].id
            const result = await alerts.acknowledgeAlert(alertId, 'admin')

            expect(result).toBe(true)
            const ack = alerts.getAlerts()[0]
            expect(ack.status).toBe('acknowledged')
            expect(ack.acknowledgedBy).toBe('admin')
        })

        it('should return false for non-existent alert', async () => {
            const result = await alerts.acknowledgeAlert('no-such-alert')
            expect(result).toBe(false)
        })
    })

    describe('resolveAlert', () => {
        it('should resolve a firing alert', async () => {
            alerts.createRule({
                name: 'Test', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: ['log'], enabled: true,
            })
            await alerts.evaluateMetric('m', 1)

            const alertId = alerts.getAlerts()[0].id
            const result = await alerts.resolveAlert(alertId)

            expect(result).toBe(true)
            expect(alerts.getAlerts()[0].status).toBe('resolved')
        })

        it('should return false for non-existent alert', async () => {
            const result = await alerts.resolveAlert('no-such-alert')
            expect(result).toBe(false)
        })
    })

    describe('getAlerts', () => {
        it('should list alerts by rule', async () => {
            const rule1 = alerts.createRule({
                name: 'R1', description: '', metric: 'm1', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: ['log'], enabled: true,
            })
            const rule2 = alerts.createRule({
                name: 'R2', description: '', metric: 'm2', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: ['log'], enabled: true,
            })

            await alerts.evaluateMetric('m1', 1)
            await alerts.evaluateMetric('m2', 1)

            const r1Alerts = alerts.getAlerts(rule1.id)
            expect(r1Alerts).toHaveLength(1)
            expect(r1Alerts[0].ruleId).toBe(rule1.id)
        })

        it('should filter alerts by status', async () => {
            alerts.createRule({
                name: 'Test', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: ['log'], enabled: true,
            })
            await alerts.evaluateMetric('m', 1)

            const firing = alerts.getAlerts(undefined, 'firing')
            expect(firing).toHaveLength(1)

            const resolved = alerts.getAlerts(undefined, 'resolved')
            expect(resolved).toHaveLength(0)
        })
    })

    describe('rule management', () => {
        it('should get a rule by id', () => {
            const created = alerts.createRule({
                name: 'Test', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: [], enabled: true,
            })
            const found = alerts.getRule(created.id)
            expect(found).not.toBeNull()
            expect(found!.id).toBe(created.id)
        })

        it('should return null for non-existent rule', () => {
            expect(alerts.getRule('no-such')).toBeNull()
        })

        it('should list all rules', () => {
            alerts.createRule({
                name: 'R1', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: [], enabled: true,
            })
            alerts.createRule({
                name: 'R2', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: [], enabled: true,
            })
            expect(alerts.listRules()).toHaveLength(2)
        })

        it('should update a rule', () => {
            const created = alerts.createRule({
                name: 'Test', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: [], enabled: true,
            })
            const updated = alerts.updateRule(created.id, { threshold: 100 })
            expect(updated!.threshold).toBe(100)
        })

        it('should return null updating non-existent rule', () => {
            expect(alerts.updateRule('no-such', { threshold: 100 })).toBeNull()
        })

        it('should delete a rule', () => {
            const created = alerts.createRule({
                name: 'Test', description: '', metric: 'm', condition: 'gt',
                threshold: 0, duration: 0, severity: 'info', channels: [], enabled: true,
            })
            expect(alerts.deleteRule(created.id)).toBe(true)
            expect(alerts.getRule(created.id)).toBeNull()
        })
    })
})
