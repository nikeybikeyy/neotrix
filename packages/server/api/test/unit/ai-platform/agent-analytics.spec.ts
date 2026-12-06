jest.mock('../../../src/app/ai-platform/agent-analytics/agent-analytics.entity')
jest.mock('../../../src/app/database/database-connection')
jest.mock('../../../src/app/database/database-common')

import { databaseConnection } from '../../../src/app/database/database-connection'
import { AgentAnalyticsService, agentAnalyticsService } from '../../../src/app/ai-platform/agent-analytics/agent-analytics.service'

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

describe('AgentAnalyticsService', () => {
    let mockLog: any
    let service: AgentAnalyticsService
    let mockRepo: ReturnType<typeof createMockRepo>

    beforeEach(() => {
        mockRepo = createMockRepo()
        ;(databaseConnection as jest.Mock).mockReturnValue({
            getRepository: jest.fn(() => mockRepo),
        })

        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        service = agentAnalyticsService(mockLog)
    })

    function mockExecutionEntity(overrides: Record<string, any> = {}) {
        const now = new Date()
        return {
            id: 'ae_test',
            agentId: 'agent-1',
            agentName: 'Test Agent',
            workspaceId: 'ws-1',
            status: 'success',
            latencyMs: 100,
            tokensUsed: 500,
            promptTokens: 200,
            completionTokens: 300,
            costUsd: 0.015,
            model: 'gpt-4',
            error: null,
            taskType: 'chat',
            startTime: new Date(now.getTime() - 60000),
            endTime: now,
            createdAt: now,
            ...overrides,
        }
    }

    describe('recordExecution', () => {
        it('should record an execution with computed cost', async () => {
            mockRepo.save.mockResolvedValue(undefined)

            const result = await service.recordExecution({
                agentId: 'agent-1',
                agentName: 'Test Agent',
                workspaceId: 'ws-1',
                status: 'success',
                startTime: new Date(),
                endTime: new Date(),
                latencyMs: 150,
                tokensUsed: 1000,
                promptTokens: 400,
                completionTokens: 600,
                model: 'gpt-4',
                taskType: 'chat',
            })

            expect(result.id).toMatch(/^ae_/)
            expect(result.cost).toBeGreaterThan(0)
            expect(mockRepo.save).toHaveBeenCalled()
        })

        it('should use default cost for unknown model', async () => {
            mockRepo.save.mockResolvedValue(undefined)

            const result = await service.recordExecution({
                agentId: 'agent-1',
                agentName: 'Test Agent',
                workspaceId: 'ws-1',
                status: 'success',
                startTime: new Date(),
                endTime: new Date(),
                latencyMs: 100,
                tokensUsed: 1000,
                promptTokens: 500,
                completionTokens: 500,
                model: 'unknown-model',
                taskType: 'chat',
            })

            expect(result.cost).toBe(0.002)
        })
    })

    describe('getAgentSummary', () => {
        it('should return agent summary with success rate and latency', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ status: 'success', latencyMs: 100, tokensUsed: 500, costUsd: 0.01 }),
                mockExecutionEntity({ status: 'success', latencyMs: 200, tokensUsed: 300, costUsd: 0.005 }),
                mockExecutionEntity({ status: 'failure', latencyMs: 300, tokensUsed: 100, costUsd: 0.002, error: 'timeout' }),
            ])

            const summary = await service.getAgentSummary('agent-1')

            expect(summary.totalExecutions).toBe(3)
            expect(summary.successCount).toBe(2)
            expect(summary.failureCount).toBe(1)
            expect(summary.successRate).toBeCloseTo(2 / 3)
            expect(summary.averageLatencyMs).toBe(200)
            expect(summary.totalTokens).toBe(900)
            expect(summary.totalCost).toBeCloseTo(0.017)
        })

        it('should return zero values for agent with no executions', async () => {
            mockRepo.find.mockResolvedValue([])

            const summary = await service.getAgentSummary('agent-empty')

            expect(summary.totalExecutions).toBe(0)
            expect(summary.successRate).toBe(0)
            expect(summary.averageLatencyMs).toBe(0)
            expect(summary.agentName).toBe('unknown')
        })

        it('should filter by since date', async () => {
            mockRepo.find.mockResolvedValue([])

            const summary = await service.getAgentSummary('agent-1', new Date('2025-01-01'))
            expect(summary.totalExecutions).toBe(0)
        })

        it('should include p95 and p99 latency', async () => {
            const execs = Array.from({ length: 100 }, (_, i) =>
                mockExecutionEntity({ latencyMs: i + 1, status: 'success' }),
            )
            mockRepo.find.mockResolvedValue(execs)

            const summary = await service.getAgentSummary('agent-1')

            expect(summary.p95LatencyMs).toBeGreaterThan(0)
            expect(summary.p99LatencyMs).toBeGreaterThan(0)
        })

        it('should return top errors', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ status: 'failure', error: 'timeout', agentName: 'Test Agent' }),
                mockExecutionEntity({ status: 'failure', error: 'timeout', agentName: 'Test Agent' }),
                mockExecutionEntity({ status: 'failure', error: 'rate_limit', agentName: 'Test Agent' }),
            ])

            const summary = await service.getAgentSummary('agent-1')

            expect(summary.topErrors).toHaveLength(2)
            expect(summary.topErrors[0].error).toBe('timeout')
            expect(summary.topErrors[0].count).toBe(2)
        })
    })

    describe('getTokenConsumption', () => {
        it('should return token consumption by model', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ model: 'gpt-4', tokensUsed: 500 }),
                mockExecutionEntity({ model: 'gpt-4', tokensUsed: 300 }),
                mockExecutionEntity({ model: 'gpt-3.5-turbo', tokensUsed: 200 }),
            ])

            const result = await service.getTokenConsumption('agent-1')

            expect(result.total).toBe(1000)
            expect(result.byModel['gpt-4']).toBe(800)
            expect(result.byModel['gpt-3.5-turbo']).toBe(200)
        })
    })

    describe('getCostMetrics', () => {
        it('should return cost metrics with projection', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ model: 'gpt-4', costUsd: 0.01 }),
                mockExecutionEntity({ model: 'gpt-4', costUsd: 0.02 }),
            ])

            const result = await service.getCostMetrics('agent-1')

            expect(result.total).toBeCloseTo(0.03)
            expect(result.byModel['gpt-4']).toBeCloseTo(0.03)
            expect(result.projected).toBeGreaterThan(0)
        })
    })

    describe('getWorkspaceAnalytics', () => {
        it('should return workspace-level analytics', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ agentId: 'a1', agentName: 'Agent A', model: 'gpt-4', tokensUsed: 500, costUsd: 0.01, status: 'success', latencyMs: 100 }),
                mockExecutionEntity({ agentId: 'a2', agentName: 'Agent B', model: 'gpt-3.5-turbo', tokensUsed: 300, costUsd: 0.003, status: 'failure', latencyMs: 200 }),
            ])

            const analytics = await service.getWorkspaceAnalytics('ws-1')

            expect(analytics.totalExecutions).toBe(2)
            expect(analytics.successRate).toBe(0.5)
            expect(analytics.topAgents).toHaveLength(2)
            expect(analytics.costByModel['gpt-4']).toBeCloseTo(0.01)
        })

        it('should handle empty workspace', async () => {
            mockRepo.find.mockResolvedValue([])

            const analytics = await service.getWorkspaceAnalytics('ws-empty')

            expect(analytics.totalExecutions).toBe(0)
            expect(analytics.successRate).toBe(0)
            expect(analytics.topAgents).toEqual([])
        })
    })

    describe('getRecentExecutions', () => {
        it('should return recent executions with limit', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ id: 'ae_1' }),
                mockExecutionEntity({ id: 'ae_2' }),
            ])

            const execs = await service.getRecentExecutions(10)

            expect(execs).toHaveLength(2)
            expect(execs[0].id).toBe('ae_1')
            expect(execs[0].cost).toBeDefined()
        })

        it('should default limit to 50', async () => {
            mockRepo.find.mockResolvedValue([])

            await service.getRecentExecutions()

            expect(mockRepo.find).toHaveBeenCalledWith(expect.objectContaining({ take: 50 }))
        })
    })

    describe('getFailureRate', () => {
        it('should return failure rate', async () => {
            mockRepo.find.mockResolvedValue([
                mockExecutionEntity({ status: 'success' }),
                mockExecutionEntity({ status: 'failure' }),
            ])

            const rate = await service.getFailureRate('agent-1')
            expect(rate).toBe(0.5)
        })
    })
})
