jest.mock('../../../src/app/ai-platform/evaluation/benchmark-run.entity')
jest.mock('../../../src/app/ai-platform/evaluation/test-case.entity')
jest.mock('../../../src/app/database/database-connection')
jest.mock('../../../src/app/database/database-common')

const origSetImmediate = global.setImmediate
beforeAll(() => { global.setImmediate = (() => {}) as any })
afterAll(() => { global.setImmediate = origSetImmediate })

import { databaseConnection } from '../../../src/app/database/database-connection'
import { evaluationService, EvaluationService } from '../../../src/app/ai-platform/evaluation/evaluation.service'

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

describe('EvaluationService', () => {
    let mockLog: any
    let service: EvaluationService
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
        service = evaluationService(mockLog)
    })

    function mockBenchmarkEntity(overrides: Record<string, any> = {}) {
        return {
            id: 'bm_123_test',
            name: 'Test Benchmark',
            description: JSON.stringify({ promptId: 'pr_1', promptVersion: 1, model: 'gpt-4' }),
            testCaseCount: 2,
            passCount: 1,
            failCount: 1,
            passRate: 0.5,
            regressionCount: 0,
            metrics: [
                { id: 'm1', name: 'Content Match', type: 'contains', weight: 1, config: {}, threshold: 0.7 },
            ],
            status: 'pending',
            startedAt: null,
            completedAt: null,
            workspaceId: '',
            createdBy: 'user-1',
            createdAt: new Date(),
            ...overrides,
        }
    }

    function mockTestCaseEntity(overrides: Record<string, any> = {}) {
        return {
            id: 'tc_1',
            benchmarkId: 'bm_123_test',
            input: 'test input',
            expectedOutput: 'expected output',
            actualOutput: null,
            score: null,
            passed: null,
            error: null,
            latencyMs: null,
            createdAt: new Date(),
            ...overrides,
        }
    }

    describe('createBenchmark', () => {
        it('should create a benchmark run', async () => {
            mockRepo.find.mockResolvedValue([])

            const result = await service.createBenchmark({
                name: 'Test Benchmark',
                promptId: 'pr_1',
                promptVersion: 1,
                model: 'gpt-4',
                testCases: [
                    { id: 'tc_1', input: 'test input', expectedOutput: 'expected output' },
                ],
                metrics: [
                    { id: 'm1', name: 'Content Match', type: 'contains', weight: 1, config: {}, threshold: 0.7 },
                ],
                createdBy: 'user-1',
            })

            expect(result.id).toMatch(/^bm_/)
            expect(result.name).toBe('Test Benchmark')
            expect(result.status).toBe('pending')
            expect(result.testCases).toHaveLength(1)
            expect(mockRepo.save).toHaveBeenCalled()
        })

        it('should use default metrics when none provided', async () => {
            mockRepo.find.mockResolvedValue([])

            const result = await service.createBenchmark({
                name: 'Default Metrics',
                promptId: 'pr_1',
                promptVersion: 1,
                model: 'gpt-4',
                testCases: [{ id: 'tc_1', input: 'hi', expectedOutput: 'hello' }],
                metrics: [],
                createdBy: 'user-1',
            })

            expect(result.metrics.length).toBeGreaterThanOrEqual(2)
        })
    })

    describe('getRun', () => {
        it('should get a benchmark run by ID', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBenchmarkEntity())
            mockRepo.find.mockResolvedValue([mockTestCaseEntity()])

            const result = await service.getRun('bm_123_test')
            expect(result).not.toBeNull()
            expect(result!.name).toBe('Test Benchmark')
        })

        it('should return null for non-existent run', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            const result = await service.getRun('no-such')
            expect(result).toBeNull()
        })
    })

    describe('listRuns', () => {
        it('should list all runs', async () => {
            mockRepo.find
                .mockResolvedValueOnce([
                    mockBenchmarkEntity({ id: 'bm_1' }),
                    mockBenchmarkEntity({ id: 'bm_2' }),
                ])
                .mockResolvedValue([])

            const runs = await service.listRuns()
            expect(runs).toHaveLength(2)
        })

        it('should filter by promptId', async () => {
            mockRepo.find.mockResolvedValue([
                mockBenchmarkEntity({ id: 'bm_1' }),
                mockBenchmarkEntity({ id: 'bm_2' }),
            ])
            mockRepo.find.mockResolvedValue([])

            const runs = await service.listRuns('pr_1')
            expect(runs.every(r => r.promptId === 'pr_1')).toBe(true)
        })
    })

    describe('executeRun', () => {
        it('should execute a run and produce results', async () => {
            const benchEntity = mockBenchmarkEntity({
                status: 'pending',
                description: JSON.stringify({
                    promptId: 'pr_1',
                    promptVersion: 1,
                    model: 'gpt-4',
                }),
            })
            const tcEntities = [
                mockTestCaseEntity({ id: 'tc_1', input: 'hello', expectedOutput: 'hello world', actualOutput: null, score: null, passed: null, error: null, latencyMs: null }),
                mockTestCaseEntity({ id: 'tc_2', input: 'test', expectedOutput: 'test output', actualOutput: null, score: null, passed: null, error: null, latencyMs: null }),
            ]

            mockRepo.findOneBy.mockResolvedValue(benchEntity)
            mockRepo.find.mockResolvedValue(tcEntities)
            mockRepo.update.mockResolvedValue(undefined)

            await service.executeRun('bm_123_test')

            expect(mockRepo.update).toHaveBeenCalledWith('bm_123_test', expect.objectContaining({
                status: 'completed',
            }))
        })

        it('should silently return for non-existent run', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            await service.executeRun('no-such')
            expect(mockRepo.update).not.toHaveBeenCalled()
        })
    })

    describe('getReport', () => {
        it('should generate a report after execution', async () => {
            const benchEntity = mockBenchmarkEntity({
                status: 'completed',
                description: JSON.stringify({
                    promptId: 'pr_1',
                    promptVersion: 1,
                    model: 'gpt-4',
                    scores: { 'Content Match': 0.8 },
                    totalScore: 0.8,
                    executionTimeMs: 500,
                    tokenUsage: { prompt: 50, completion: 100, total: 150 },
                }),
            })
            const tcEntities = [
                mockTestCaseEntity({
                    id: 'tc_1',
                    input: 'hello',
                    expectedOutput: 'hello world',
                    actualOutput: '[mock] response to: "hello..."',
                    score: 0.9,
                    passed: true,
                    error: JSON.stringify({ metricScores: { 'Content Match': 0.9 }, tokenUsage: { prompt: 5, completion: 30, total: 35 } }),
                    latencyMs: 100,
                }),
            ]

            mockRepo.findOneBy.mockResolvedValue(benchEntity)
            mockRepo.find.mockResolvedValue(tcEntities)

            const report = await service.getReport('bm_123_test')
            expect(report).not.toBeNull()
            expect(report!.passed).toBe(1)
            expect(report!.totalTestCases).toBe(1)
        })

        it('should return null for non-existent run', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            const report = await service.getReport('no-such')
            expect(report).toBeNull()
        })

        it('should return null if run has no results', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockBenchmarkEntity())
            mockRepo.find.mockResolvedValue([mockTestCaseEntity()]) // no actual output

            const report = await service.getReport('bm_123_test')
            expect(report).toBeNull()
        })

        it('should detect regression against previous run', async () => {
            const benchEntity = mockBenchmarkEntity({
                status: 'completed',
                description: JSON.stringify({
                    promptId: 'pr_1',
                    promptVersion: 1,
                    model: 'gpt-4',
                    totalScore: 0.5,
                }),
            })
            const tcEntities = [
                mockTestCaseEntity({
                    id: 'tc_1',
                    input: 'hi',
                    expectedOutput: 'hello',
                    actualOutput: '[mock] response',
                    score: 0.5,
                    passed: true,
                    error: JSON.stringify({ metricScores: { 'Content Match': 0.5 }, tokenUsage: { prompt: 5, completion: 10, total: 15 } }),
                    latencyMs: 50,
                }),
            ]

            const prevBenchEntity = mockBenchmarkEntity({
                id: 'bm_prev',
                status: 'completed',
                description: JSON.stringify({
                    promptId: 'pr_1',
                    promptVersion: 1,
                    model: 'gpt-4',
                    totalScore: 0.8,
                    scores: { 'Content Match': 0.8 },
                }),
            })
            const prevTcEntities = [
                mockTestCaseEntity({
                    id: 'tc_prev',
                    benchmarkId: 'bm_prev',
                    input: 'hi',
                    expectedOutput: 'hello',
                    actualOutput: '[mock] response',
                    score: 0.8,
                    passed: true,
                    error: JSON.stringify({ metricScores: { 'Content Match': 0.8 }, tokenUsage: { prompt: 5, completion: 10, total: 15 } }),
                    latencyMs: 50,
                }),
            ]

            mockRepo.findOneBy
                .mockResolvedValueOnce(benchEntity)
                .mockResolvedValueOnce(prevBenchEntity)
            mockRepo.find
                .mockResolvedValueOnce(tcEntities)
                .mockResolvedValueOnce([benchEntity, prevBenchEntity])
                .mockResolvedValue([])

            const report = await service.getReport('bm_123_test')
            expect(report!.improvement).toBeDefined()
            expect(report!.improvement!.regression).toBe(true)
            expect(report!.improvement!.scoreDelta).toBeLessThan(0)
        })
    })
})
