jest.mock('../../../src/app/ai-platform/cost-controls/budget.entity')
jest.mock('../../../src/app/ai-platform/cost-controls/usage-alert.entity')
jest.mock('../../../src/app/database/database-connection')
jest.mock('../../../src/app/database/database-common')

import { databaseConnection } from '../../../src/app/database/database-connection'
import { CostControlService, costControlService } from '../../../src/app/ai-platform/cost-controls/cost-controls.service'

function createMockRepo() {
    return {
        findOneBy: jest.fn(),
        find: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        manager: { transaction: jest.fn() },
    }
}

const mockManager = {
    getRepository: jest.fn(),
}

describe('CostControlService', () => {
    let mockLog: any
    let service: CostControlService
    let mockRepo: ReturnType<typeof createMockRepo>

    beforeEach(() => {
        mockRepo = createMockRepo()
        ;(databaseConnection as jest.Mock).mockReturnValue({
            getRepository: jest.fn(() => mockRepo),
        })
        mockManager.getRepository.mockReturnValue(mockRepo)
        mockRepo.manager.transaction.mockImplementation(async (cb: any) => {
            await cb(mockManager)
        })

        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        service = costControlService(mockLog)
    })

    function mockBudgetEntity(overrides: Record<string, any> = {}) {
        const now = new Date()
        return {
            id: 'bud_test',
            name: 'Test Budget',
            scope: 'workspace',
            scopeId: 'ws-1',
            totalBudget: 100,
            usedAmount: 0,
            currency: 'USD',
            period: 'monthly',
            startDate: new Date(now.getFullYear(), now.getMonth(), 1),
            endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59),
            isActive: true,
            alertsEnabled: true,
            monthlyTokenQuota: 100000,
            spentTokens: 0,
            notifyAtPercent: 80,
            hardCap: true,
            modelQuotas: {},
            createdAt: now,
            updatedAt: now,
            ...overrides,
        }
    }

    function mockAlertEntity(overrides: Record<string, any> = {}) {
        return {
            id: 'alert_test',
            budgetId: 'bud_test',
            threshold: 80,
            state: 'budget_warning',
            alertType: 'budget_warning',
            message: 'Warning',
            currentValue: 85,
            firedAt: new Date(),
            acknowledgedAt: null,
            acknowledgedBy: null,
            createdAt: new Date(),
            ...overrides,
        }
    }

    describe('createBudget', () => {
        it('should create a budget', async () => {
            mockRepo.save.mockResolvedValue(mockBudgetEntity())

            const result = await service.createBudget({
                scope: 'workspace',
                scopeId: 'ws-1',
                name: 'Test Budget',
                monthlyTokenQuota: 100000,
                monthlyBudgetUsd: 100,
            })

            expect(result.id).toMatch(/^bud_/)
            expect(result.name).toBe('Test Budget')
            expect(result.spentTokens).toBe(0)
            expect(result.spentUsd).toBe(0)
        })

        it('should respect optional parameters', async () => {
            mockRepo.save.mockResolvedValue(mockBudgetEntity({
                notifyAtPercent: 90,
                hardCap: false,
                alertsEnabled: false,
            }))

            const result = await service.createBudget({
                scope: 'user',
                scopeId: 'user-1',
                name: 'User Budget',
                monthlyTokenQuota: 50000,
                monthlyBudgetUsd: 50,
                notifyAtPercent: 90,
                hardCap: false,
                alertsEnabled: false,
            })

            expect(result.notifyAtPercent).toBe(90)
            expect(result.hardCap).toBe(false)
            expect(result.alertsEnabled).toBe(false)
        })
    })

    describe('getBudget', () => {
        it('should get budget by ID', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBudgetEntity())

            const result = await service.getBudget('bud_test')
            expect(result).not.toBeNull()
            expect(result!.name).toBe('Test Budget')
        })

        it('should return null for non-existent budget', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            const result = await service.getBudget('no-such')
            expect(result).toBeNull()
        })
    })

    describe('listBudgets', () => {
        it('should list budgets with scoping', async () => {
            mockRepo.find.mockResolvedValue([
                mockBudgetEntity({ id: 'bud_1' }),
                mockBudgetEntity({ id: 'bud_2' }),
            ])

            const budgets = await service.listBudgets('workspace', 'ws-1')
            expect(budgets).toHaveLength(2)
        })

        it('should return empty for no matching budgets', async () => {
            mockRepo.find.mockResolvedValue([])
            const budgets = await service.listBudgets('user', 'no-user')
            expect(budgets).toEqual([])
        })
    })

    describe('recordUsage', () => {
        it('should record usage and update budget', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockBudgetEntity({ spentTokens: 100, usedAmount: 10, modelQuotas: {} }))
                .mockResolvedValueOnce(mockBudgetEntity({ spentTokens: 150, usedAmount: 15, alertsEnabled: false }))

            await service.recordUsage({
                budgetId: 'bud_test',
                tokens: 50,
                cost: 5,
                model: 'gpt-4',
            })

            expect(mockRepo.update).toHaveBeenCalledWith('bud_test', expect.objectContaining({
                spentTokens: 150,
            }))
        })

        it('should silently return for non-existent budget', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)

            await service.recordUsage({
                budgetId: 'no-such',
                tokens: 100,
                cost: 10,
                model: 'gpt-4',
            })

            expect(mockRepo.update).not.toHaveBeenCalled()
        })
    })

    describe('checkUsageAllowed', () => {
        it('should allow when under cap', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBudgetEntity({ hardCap: true, spentTokens: 50, usedAmount: 5 }))

            const result = await service.checkUsageAllowed('bud_test', 100, 10)
            expect(result.allowed).toBe(true)
        })

        it('should reject when token quota exceeded', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBudgetEntity({
                hardCap: true,
                monthlyTokenQuota: 1000,
                spentTokens: 950,
                totalBudget: 100,
                usedAmount: 30,
            }))

            const result = await service.checkUsageAllowed('bud_test', 100, 10)
            expect(result.allowed).toBe(false)
            expect(result.reason).toContain('Token quota exceeded')
        })

        it('should reject when budget exceeded in USD', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBudgetEntity({
                hardCap: true,
                monthlyTokenQuota: 100000,
                spentTokens: 100,
                totalBudget: 100,
                usedAmount: 95,
            }))

            const result = await service.checkUsageAllowed('bud_test', 10, 10)
            expect(result.allowed).toBe(false)
            expect(result.reason).toContain('Budget exceeded')
        })

        it('should allow all when hardCap is false', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBudgetEntity({
                hardCap: false,
                spentTokens: 99999,
                monthlyTokenQuota: 1000,
            }))

            const result = await service.checkUsageAllowed('bud_test', 10000, 1000)
            expect(result.allowed).toBe(true)
        })

        it('should allow when budget not found', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)

            const result = await service.checkUsageAllowed('no-such', 100, 10)
            expect(result.allowed).toBe(true)
        })
    })

    describe('getForecast', () => {
        it('should generate forecast for active budget', async () => {
            const entity = mockBudgetEntity({ spentTokens: 5000, usedAmount: 25, totalBudget: 100 })
            mockRepo.findOneBy.mockResolvedValue(entity)

            const forecast = await service.getForecast('bud_test')

            expect(forecast).not.toBeNull()
            expect(forecast!.currentSpend).toBe(25)
            expect(forecast!.remainingBudget).toBe(75)
            expect(forecast!.recommendation).toMatch(/^on_track|caution|over_limit$/)
        })

        it('should return null for non-existent budget', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)

            const forecast = await service.getForecast('no-such')
            expect(forecast).toBeNull()
        })

        it('should return over_limit when spending exceeds 110%', async () => {
            const now = new Date()
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
            const entity = mockBudgetEntity({
                totalBudget: 10,
                usedAmount: 9.5,
                startDate: monthStart,
            })
            mockRepo.findOneBy.mockResolvedValue(entity)

            const forecast = await service.getForecast('bud_test')
            expect(forecast!.recommendation).toBe('over_limit')
        })
    })

    describe('alerts', () => {
        it('should generate alerts when usage exceeds thresholds during recordUsage', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockBudgetEntity({
                    spentTokens: 95000,
                    monthlyTokenQuota: 100000,
                    notifyAtPercent: 80,
                    alertsEnabled: true,
                    hardCap: true,
                    usedAmount: 0,
                    totalBudget: 100,
                }))
                .mockResolvedValueOnce(mockBudgetEntity({
                    spentTokens: 95000,
                    monthlyTokenQuota: 100000,
                    notifyAtPercent: 80,
                    alertsEnabled: true,
                    hardCap: true,
                    usedAmount: 0,
                    totalBudget: 100,
                }))

            const mockAlertSave = jest.fn().mockResolvedValue(undefined)
            mockManager.getRepository
                .mockReturnValueOnce(mockRepo)
                .mockReturnValueOnce({ save: mockAlertSave, update: jest.fn() })

            await service.recordUsage({
                budgetId: 'bud_test',
                tokens: 10000,
                cost: 5,
                model: 'gpt-4',
            })

            expect(mockAlertSave).toHaveBeenCalled()
        })

        it('should get alerts for a budget', async () => {
            mockRepo.find.mockResolvedValue([mockAlertEntity()])

            const alerts = await service.getAlerts('bud_test')
            expect(alerts).toHaveLength(1)
            expect(alerts[0].acknowledged).toBe(false)
        })

        it('should filter out acknowledged alerts by default', async () => {
            mockRepo.find.mockResolvedValue([
                mockAlertEntity({ id: 'a1', acknowledgedAt: null }),
                mockAlertEntity({ id: 'a2', acknowledgedAt: new Date() }),
            ])

            const alerts = await service.getAlerts('bud_test')
            expect(alerts).toHaveLength(1)
        })

        it('should include acknowledged when flag set', async () => {
            mockRepo.find.mockResolvedValue([
                mockAlertEntity({ id: 'a1', acknowledgedAt: null }),
                mockAlertEntity({ id: 'a2', acknowledgedAt: new Date() }),
            ])

            const alerts = await service.getAlerts('bud_test', true)
            expect(alerts).toHaveLength(2)
        })

        it('should acknowledge an alert', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockAlertEntity())
            mockRepo.update.mockResolvedValue(undefined)

            const result = await service.acknowledgeAlert('alert_test')
            expect(result).toBe(true)
            expect(mockRepo.update).toHaveBeenCalledWith('alert_test', expect.objectContaining({
                acknowledgedAt: expect.any(Date),
            }))
        })

        it('should return false acknowledging non-existent alert', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)

            const result = await service.acknowledgeAlert('no-such')
            expect(result).toBe(false)
        })
    })
})
