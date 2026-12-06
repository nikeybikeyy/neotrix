import { FastifyBaseLogger } from 'fastify'
import { v4 as uuid } from 'uuid'
import { Repository } from 'typeorm'
import { databaseConnection } from '../../database/database-connection'
import { BenchmarkRunEntity } from './benchmark-run.entity'
import type { BenchmarkRun as BenchmarkRunSchema } from './benchmark-run.entity'
import { TestCaseEntity } from './test-case.entity'
import type { TestCase as TestCaseSchema } from './test-case.entity'

export type MetricType = 'exact_match' | 'contains' | 'regex' | 'llm_judge' | 'semantic_similarity' | 'custom'

export interface ScoringMetric {
  id: string
  name: string
  type: MetricType
  weight: number
  config: Record<string, unknown>
  threshold?: number
}

export interface TestCase {
  id: string
  input: string
  expectedOutput: string
  context?: Record<string, unknown>
  tags?: string[]
}

export interface BenchmarkRun {
  id: string
  name: string
  promptId: string
  promptVersion: number
  model: string
  testCases: TestCase[]
  metrics: ScoringMetric[]
  status: 'pending' | 'running' | 'completed' | 'failed'
  results?: BenchmarkResult[]
  scores?: Record<string, number>
  totalScore?: number
  executionTimeMs?: number
  tokenUsage?: { prompt: number; completion: number; total: number }
  startedAt?: Date
  completedAt?: Date
  createdBy: string
  createdAt: Date
}

export interface BenchmarkResult {
  testCaseId: string
  input: string
  expectedOutput: string
  actualOutput: string
  scores: Record<string, number>
  totalScore: number
  passed: boolean
  latencyMs: number
  tokenUsage: { prompt: number; completion: number; total: number }
  error?: string
}

export interface EvaluationReport {
  runId: string
  name: string
  totalTestCases: number
  passed: number
  failed: number
  passRate: number
  averageScore: number
  averageLatencyMs: number
  totalTokens: number
  metricScores: Record<string, number>
  improvement?: {
    previousRunId?: string
    scoreDelta?: number
    regression: boolean
  }
}

function parseBenchmarkDescription(description: string | null): Record<string, unknown> {
  try {
    return JSON.parse(description ?? '{}')
  } catch {
    return {}
  }
}

function parseTestCaseError(error: string | null): { metricScores: Record<string, number>; tokenUsage?: { prompt: number; completion: number; total: number }; error?: string } {
  try {
    const parsed = JSON.parse(error ?? '{}')
    return {
      metricScores: (parsed.metricScores ?? {}) as Record<string, number>,
      tokenUsage: parsed.tokenUsage as { prompt: number; completion: number; total: number } | undefined,
      error: parsed.error as string | undefined,
    }
  } catch {
    return { metricScores: {}, error: error ?? undefined }
  }
}

export class EvaluationService {
  private log: FastifyBaseLogger

  constructor(log: FastifyBaseLogger) {
    this.log = log
  }

  private get benchmarkRepo(): Repository<BenchmarkRunSchema> {
    return databaseConnection().getRepository(BenchmarkRunEntity)
  }

  private get testCaseRepo(): Repository<TestCaseSchema> {
    return databaseConnection().getRepository(TestCaseEntity)
  }

  private async toBenchmarkRun(entity: BenchmarkRunSchema): Promise<BenchmarkRun> {
    const desc = parseBenchmarkDescription(entity.description)
    const testCaseEntities = await this.testCaseRepo.find({
      where: { benchmarkId: entity.id },
      order: { createdAt: 'ASC' },
    })

    const testCases: TestCase[] = testCaseEntities.map(tc => ({
      id: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
    }))

    let results: BenchmarkResult[] | undefined
    if (testCaseEntities.length > 0 && testCaseEntities[0].actualOutput) {
      results = testCaseEntities.map(tc => {
        const parsed = parseTestCaseError(tc.error)
        return {
          testCaseId: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: tc.actualOutput ?? '',
          scores: parsed.metricScores,
          totalScore: tc.score ?? 0,
          passed: tc.passed ?? false,
          latencyMs: tc.latencyMs ?? 0,
          tokenUsage: parsed.tokenUsage ?? { prompt: 0, completion: 0, total: 0 },
          error: parsed.error,
        }
      })
    }

    return {
      id: entity.id,
      name: entity.name,
      promptId: (desc.promptId as string) ?? '',
      promptVersion: (desc.promptVersion as number) ?? 1,
      model: (desc.model as string) ?? '',
      testCases,
      metrics: (entity.metrics as unknown as ScoringMetric[]) ?? [],
      status: entity.status as BenchmarkRun['status'],
      results,
      scores: desc.scores as Record<string, number> | undefined,
      totalScore: desc.totalScore as number | undefined,
      executionTimeMs: desc.executionTimeMs as number | undefined,
      tokenUsage: desc.tokenUsage as { prompt: number; completion: number; total: number } | undefined,
      startedAt: entity.startedAt ?? undefined,
      completedAt: entity.completedAt ?? undefined,
      createdBy: entity.createdBy,
      createdAt: entity.createdAt,
    }
  }

  async createBenchmark(params: {
    name: string
    promptId: string
    promptVersion: number
    model: string
    testCases: TestCase[]
    metrics: ScoringMetric[]
    createdBy: string
  }): Promise<BenchmarkRun> {
    const runId = `bm_${Date.now()}_${uuid().slice(0, 8)}`
    const metrics = params.metrics && params.metrics.length > 0 ? params.metrics : this.defaultMetrics()
    const now = new Date()

    await this.benchmarkRepo.manager.transaction(async (manager) => {
      const bRepo = manager.getRepository(BenchmarkRunEntity)
      const tcRepo = manager.getRepository(TestCaseEntity)

      await bRepo.save({
        id: runId,
        name: params.name,
        description: JSON.stringify({
          promptId: params.promptId,
          promptVersion: params.promptVersion,
          model: params.model,
        }),
        testCaseCount: params.testCases.length,
        passCount: 0,
        failCount: 0,
        passRate: 0,
        regressionCount: 0,
        metrics: metrics as unknown as Record<string, unknown>,
        status: 'pending',
        startedAt: null,
        completedAt: null,
        workspaceId: '',
        createdBy: params.createdBy,
        createdAt: now,
      })

      for (const tc of params.testCases) {
        await tcRepo.save({
          id: tc.id,
          benchmarkId: runId,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: null,
          score: null,
          passed: null,
          error: null,
          latencyMs: null,
          createdAt: now,
        })
      }
    })

    const metricsArray = metrics as ScoringMetric[]
    const run: BenchmarkRun = {
      id: runId,
      name: params.name,
      promptId: params.promptId,
      promptVersion: params.promptVersion,
      model: params.model,
      testCases: params.testCases,
      metrics: metricsArray,
      status: 'pending',
      createdBy: params.createdBy,
      createdAt: now,
    }

    this.log.info({ runId, testCases: params.testCases.length }, '[Evaluation] Benchmark created')

    setImmediate(() => this.executeRun(runId))
    return run
  }

  async executeRun(runId: string): Promise<void> {
    const entity = await this.benchmarkRepo.findOneBy({ id: runId })
    if (!entity) return
    const run = await this.toBenchmarkRun(entity)

    const now = new Date()
    await this.benchmarkRepo.update(runId, {
      status: 'running',
      startedAt: now,
    })

    const results: BenchmarkResult[] = []
    const startTime = Date.now()

    for (const testCase of run.testCases) {
      const result = await this.evaluateTestCase(testCase, run)
      results.push(result)
    }

    const totalScore = results.reduce((sum, r) => sum + r.totalScore, 0) / results.length
    const executionTimeMs = Date.now() - startTime
    const passed = results.filter(r => r.passed).length
    const failed = results.length - passed

    const scores: Record<string, number> = {}
    for (const metric of run.metrics) {
      const metricScores = results.map(r => r.scores[metric.name] ?? 0)
      scores[metric.name] = metricScores.reduce((a, b) => a + b, 0) / metricScores.length
    }

    const totalTokens = results.reduce((s, r) => s + r.tokenUsage.total, 0)
    const completedAt = new Date()

    await this.benchmarkRepo.manager.transaction(async (manager) => {
      const bRepo = manager.getRepository(BenchmarkRunEntity)
      const tcRepo = manager.getRepository(TestCaseEntity)

      await bRepo.update(runId, {
        status: 'completed',
        passCount: passed,
        failCount: failed,
        testCaseCount: results.length,
        passRate: results.length > 0 ? passed / results.length : 0,
        completedAt,
        description: JSON.stringify({
          promptId: run.promptId,
          promptVersion: run.promptVersion,
          model: run.model,
          executionTimeMs,
          totalScore,
          scores,
          tokenUsage: { prompt: 0, completion: 0, total: totalTokens },
        }),
      })

      for (const result of results) {
        await tcRepo.update(result.testCaseId, {
          actualOutput: result.actualOutput,
          score: result.totalScore,
          passed: result.passed,
          latencyMs: result.latencyMs,
          error: JSON.stringify({
            metricScores: result.scores,
            tokenUsage: result.tokenUsage,
            ...(result.error ? { error: result.error } : {}),
          }),
        })
      }
    })

    this.log.info({ runId, score: totalScore, time: executionTimeMs }, '[Evaluation] Benchmark completed')
  }

  private async evaluateTestCase(testCase: TestCase, run: BenchmarkRun): Promise<BenchmarkResult> {
    const tcStart = Date.now()
    const actualOutput = `[mock] response to: "${testCase.input.slice(0, 40)}..."`
    const scores: Record<string, number> = {}

    for (const metric of run.metrics) {
      scores[metric.name] = this.scoreOutput(actualOutput, testCase.expectedOutput, metric)
    }

    const totalScore = Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length

    return {
      testCaseId: testCase.id,
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput,
      scores,
      totalScore,
      passed: totalScore >= (run.metrics[0]?.threshold ?? 0.7),
      latencyMs: Date.now() - tcStart,
      tokenUsage: { prompt: testCase.input.length, completion: actualOutput.length, total: testCase.input.length + actualOutput.length },
    }
  }

  private scoreOutput(actual: string, expected: string, metric: ScoringMetric): number {
    switch (metric.type) {
      case 'exact_match':
        return actual.trim() === expected.trim() ? 1 : 0
      case 'contains':
        return expected.length > 0 && actual.includes(expected.slice(0, 20)) ? 0.9 : 0.3
      case 'regex': {
        try {
          const pattern = metric.config?.pattern as string
          if (!pattern) return 0.5
          return new RegExp(pattern).test(actual) ? 1 : 0
        } catch { return 0.5 }
      }
      case 'semantic_similarity': {
        const a = actual.toLowerCase().trim()
        const e = expected.toLowerCase().trim()
        if (!a || !e) return 0
        const aWords = new Set(a.split(/\s+/))
        const eWords = new Set(e.split(/\s+/))
        const intersection = new Set([...aWords].filter(w => eWords.has(w)))
        return intersection.size / Math.max(eWords.size, 1)
      }
      default:
        return 0.5
    }
  }

  private defaultMetrics(): ScoringMetric[] {
    return [
      { id: 'm1', name: 'Content Match', type: 'contains', weight: 1, config: {}, threshold: 0.7 },
      { id: 'm2', name: 'Semantic Similarity', type: 'semantic_similarity', weight: 1, config: {}, threshold: 0.6 },
    ]
  }

  async getRun(runId: string): Promise<BenchmarkRun | null> {
    const entity = await this.benchmarkRepo.findOneBy({ id: runId })
    if (!entity) return null
    return this.toBenchmarkRun(entity)
  }

  async listRuns(promptId?: string): Promise<BenchmarkRun[]> {
    const entities = await this.benchmarkRepo.find({ order: { createdAt: 'DESC' } })

    const results: BenchmarkRun[] = []
    for (const entity of entities) {
      const run = await this.toBenchmarkRun(entity)
      if (promptId && run.promptId !== promptId) continue
      results.push(run)
    }
    return results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async getReport(runId: string): Promise<EvaluationReport | null> {
    const run = await this.getRun(runId)
    if (!run || !run.results) return null

    const passed = run.results.filter(r => r.passed).length
    const avgScore = run.results.reduce((s, r) => s + r.totalScore, 0) / run.results.length
    const avgLatency = run.results.reduce((s, r) => s + r.latencyMs, 0) / run.results.length
    const totalTokens = run.results.reduce((s, r) => s + r.tokenUsage.total, 0)

    const metricScores: Record<string, number> = {}
    for (const metric of run.metrics) {
      const scores = run.results.map(r => r.scores[metric.name] ?? 0)
      metricScores[metric.name] = scores.reduce((a, b) => a + b, 0) / scores.length
    }

    const previousRuns = await this.listRuns(run.promptId)
    const previousRun = previousRuns.find(r => r.id !== runId && r.status === 'completed')

    const report: EvaluationReport = {
      runId: run.id,
      name: run.name,
      totalTestCases: run.testCases.length,
      passed,
      failed: run.testCases.length - passed,
      passRate: passed / run.testCases.length,
      averageScore: avgScore,
      averageLatencyMs: avgLatency,
      totalTokens,
      metricScores,
    }

    if (previousRun && previousRun.totalScore != null) {
      report.improvement = {
        previousRunId: previousRun.id,
        scoreDelta: avgScore - previousRun.totalScore,
        regression: avgScore < previousRun.totalScore,
      }
    }

    return report
  }
}

export const evaluationService = (log: FastifyBaseLogger) => new EvaluationService(log)
