import { FastifyBaseLogger } from 'fastify'
import { Repository, MoreThanOrEqual } from 'typeorm'
import { databaseConnection } from '../../database/database-connection'
import { AgentExecutionEntity } from './agent-analytics.entity'
import type { AgentExecution } from './agent-analytics.entity'

export interface AgentExecutionRecord {
  id: string
  agentId: string
  agentName: string
  workspaceId: string
  status: 'success' | 'failure' | 'timeout' | 'error'
  startTime: Date
  endTime: Date
  latencyMs: number
  tokensUsed: number
  promptTokens: number
  completionTokens: number
  model: string
  cost: number
  error?: string
  taskType: string
}

export interface AgentAnalyticsSummary {
  agentId: string
  agentName: string
  totalExecutions: number
  successCount: number
  failureCount: number
  successRate: number
  failureRate: number
  averageLatencyMs: number
  p95LatencyMs: number
  p99LatencyMs: number
  totalTokens: number
  totalCost: number
  averageCostPerRun: number
  topErrors: { error: string; count: number }[]
  executionsByHour: Record<string, number>
  executionsByDay: Record<string, number>
}

export class AgentAnalyticsService {
  private log: FastifyBaseLogger

  constructor(log: FastifyBaseLogger) {
    this.log = log
  }

  private get repo(): Repository<AgentExecution> {
    return databaseConnection().getRepository(AgentExecutionEntity)
  }

  private tokenCostPerModel: Record<string, number> = {
    'gpt-4': 0.03,
    'gpt-4-turbo': 0.01,
    'gpt-3.5-turbo': 0.0015,
    'claude-3-opus': 0.015,
    'claude-3-sonnet': 0.003,
    'claude-3-haiku': 0.00025,
    'gemini-pro': 0.001,
    'llama-3-70b': 0.001,
    'llama-3-8b': 0.00015,
    'mistral-large': 0.004,
    'default': 0.002,
  }

  async recordExecution(record: Omit<AgentExecutionRecord, 'id' | 'cost'>): Promise<AgentExecutionRecord> {
    const costPerToken = this.tokenCostPerModel[record.model] ?? this.tokenCostPerModel['default']
    const id = `ae_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const cost = (record.tokensUsed / 1000) * costPerToken

    await this.repo.save({
      id,
      agentId: record.agentId,
      agentName: record.agentName,
      workspaceId: record.workspaceId,
      status: record.status,
      latencyMs: record.latencyMs,
      tokensUsed: record.tokensUsed,
      promptTokens: record.promptTokens,
      completionTokens: record.completionTokens,
      costUsd: cost,
      model: record.model,
      error: record.error ?? null,
      taskType: record.taskType,
      startTime: record.startTime,
      endTime: record.endTime,
    })

    const execution: AgentExecutionRecord = {
      ...record,
      id,
      cost,
    }
    return execution
  }

  async getAgentSummary(agentId: string, since?: Date): Promise<AgentAnalyticsSummary> {
    const where: Record<string, unknown> = { agentId }
    if (since) where.startTime = MoreThanOrEqual(since)

    const filtered = await this.repo.find({ where })

    const successCount = filtered.filter(r => r.status === 'success').length
    const failureCount = filtered.filter(r => r.status !== 'success').length
    const total = filtered.length

    const latencies = filtered.map(r => r.latencyMs).sort((a, b) => a - b)
    const avgLatency = latencies.length > 0 ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0
    const p95Idx = Math.ceil(latencies.length * 0.95) - 1
    const p99Idx = Math.ceil(latencies.length * 0.99) - 1

    const errorCounts = new Map<string, number>()
    filtered.filter(r => r.error).forEach(r => {
      errorCounts.set(r.error!, (errorCounts.get(r.error!) ?? 0) + 1)
    })

    const executionsByHour: Record<string, number> = {}
    const executionsByDay: Record<string, number> = {}
    filtered.forEach(r => {
      const hour = `${r.startTime.getFullYear()}-${String(r.startTime.getMonth() + 1).padStart(2, '0')}-${String(r.startTime.getDate()).padStart(2, '0')}T${String(r.startTime.getHours()).padStart(2, '0')}`
      const day = hour.slice(0, 10)
      executionsByHour[hour] = (executionsByHour[hour] ?? 0) + 1
      executionsByDay[day] = (executionsByDay[day] ?? 0) + 1
    })

    return {
      agentId,
      agentName: filtered[0]?.agentName ?? 'unknown',
      totalExecutions: total,
      successCount,
      failureCount,
      successRate: total > 0 ? successCount / total : 0,
      failureRate: total > 0 ? failureCount / total : 0,
      averageLatencyMs: avgLatency,
      p95LatencyMs: p95Idx >= 0 ? latencies[p95Idx] : 0,
      p99LatencyMs: p99Idx >= 0 ? latencies[p99Idx] : 0,
      totalTokens: filtered.reduce((s, r) => s + r.tokensUsed, 0),
      totalCost: filtered.reduce((s, r) => s + r.costUsd, 0),
      averageCostPerRun: total > 0 ? filtered.reduce((s, r) => s + r.costUsd, 0) / total : 0,
      topErrors: [...errorCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([error, count]) => ({ error, count })),
      executionsByHour,
      executionsByDay,
    }
  }

  async getWorkspaceAnalytics(workspaceId: string, since?: Date): Promise<{
    totalExecutions: number
    successRate: number
    averageLatencyMs: number
    totalTokens: number
    totalCost: number
    topAgents: { agentId: string; agentName: string; executions: number }[]
    costByModel: Record<string, number>
    tokensByDay: Record<string, number>
  }> {
    const where: Record<string, unknown> = { workspaceId }
    if (since) where.startTime = MoreThanOrEqual(since)

    const filtered = await this.repo.find({ where })

    const successCount = filtered.filter(r => r.status === 'success').length
    const avgLatency = filtered.length > 0 ? filtered.reduce((s, r) => s + r.latencyMs, 0) / filtered.length : 0

    const agentCounts = new Map<string, { agentId: string; agentName: string; executions: number }>()
    filtered.forEach(r => {
      const existing = agentCounts.get(r.agentId)
      if (existing) existing.executions++
      else agentCounts.set(r.agentId, { agentId: r.agentId, agentName: r.agentName, executions: 1 })
    })

    const costByModel: Record<string, number> = {}
    const tokensByDay: Record<string, number> = {}
    filtered.forEach(r => {
      costByModel[r.model] = (costByModel[r.model] ?? 0) + r.costUsd
      const day = `${r.startTime.getFullYear()}-${String(r.startTime.getMonth() + 1).padStart(2, '0')}-${String(r.startTime.getDate()).padStart(2, '0')}`
      tokensByDay[day] = (tokensByDay[day] ?? 0) + r.tokensUsed
    })

    return {
      totalExecutions: filtered.length,
      successRate: filtered.length > 0 ? successCount / filtered.length : 0,
      averageLatencyMs: avgLatency,
      totalTokens: filtered.reduce((s, r) => s + r.tokensUsed, 0),
      totalCost: filtered.reduce((s, r) => s + r.costUsd, 0),
      topAgents: [...agentCounts.values()].sort((a, b) => b.executions - a.executions).slice(0, 20),
      costByModel,
      tokensByDay,
    }
  }

  async getRecentExecutions(limit = 50): Promise<AgentExecutionRecord[]> {
    const entities = await this.repo.find({
      order: { createdAt: 'DESC' },
      take: limit,
    })
    return entities.map(e => ({
      id: e.id,
      agentId: e.agentId,
      agentName: e.agentName,
      workspaceId: e.workspaceId,
      status: e.status as AgentExecutionRecord['status'],
      startTime: e.startTime,
      endTime: e.endTime,
      latencyMs: e.latencyMs,
      tokensUsed: e.tokensUsed,
      promptTokens: e.promptTokens,
      completionTokens: e.completionTokens,
      model: e.model,
      cost: e.costUsd,
      error: e.error ?? undefined,
      taskType: e.taskType,
    }))
  }

  async getFailureRate(agentId: string, since?: Date): Promise<number> {
    const summary = await this.getAgentSummary(agentId, since)
    return summary.failureRate
  }

  async getTokenConsumption(agentId: string, since?: Date): Promise<{ total: number; byModel: Record<string, number> }> {
    const where: Record<string, unknown> = { agentId }
    if (since) where.startTime = MoreThanOrEqual(since)

    const filtered = await this.repo.find({ where })

    const byModel: Record<string, number> = {}
    filtered.forEach(r => {
      byModel[r.model] = (byModel[r.model] ?? 0) + r.tokensUsed
    })

    return { total: filtered.reduce((s, r) => s + r.tokensUsed, 0), byModel }
  }

  async getCostMetrics(agentId: string, since?: Date): Promise<{ total: number; byModel: Record<string, number>; projected: number }> {
    const where: Record<string, unknown> = { agentId }
    if (since) where.startTime = MoreThanOrEqual(since)

    const filtered = await this.repo.find({ where })

    const byModel: Record<string, number> = {}
    filtered.forEach(r => {
      byModel[r.model] = (byModel[r.model] ?? 0) + r.costUsd
    })

    const total = filtered.reduce((s, r) => s + r.costUsd, 0)
    const daysSince = since ? Math.max(1, (Date.now() - since.getTime()) / (1000 * 60 * 60 * 24)) : 30
    const projected = (total / daysSince) * 30

    return { total, byModel, projected }
  }
}

export const agentAnalyticsService = (log: FastifyBaseLogger) => new AgentAnalyticsService(log)
