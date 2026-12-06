import { FastifyBaseLogger } from 'fastify'
import { Repository } from 'typeorm'
import { databaseConnection } from '../../database/database-connection'
import { BudgetEntity } from './budget.entity'
import type { Budget } from './budget.entity'
import { UsageAlertEntity } from './usage-alert.entity'
import type { UsageAlert as UsageAlertSchema } from './usage-alert.entity'

export interface BudgetConfig {
  id: string
  scope: 'user' | 'workspace'
  scopeId: string
  name: string
  monthlyTokenQuota: number
  monthlyBudgetUsd: number
  notifyAtPercent: number
  hardCap: boolean
  spentTokens: number
  spentUsd: number
  periodStart: Date
  periodEnd: Date
  alertsEnabled: boolean
  createdAt: Date
  updatedAt: Date
}

export interface TokenQuota {
  id: string
  budgetId: string
  model: string
  quotaTokens: number
  usedTokens: number
  resetPeriod: 'daily' | 'monthly'
}

export interface CostForecast {
  budgetId: string
  currentSpend: number
  dailyAverage: number
  projectedMonthly: number
  remainingBudget: number
  estimatedOverage: number
  daysRemaining: number
  recommendation: 'on_track' | 'caution' | 'over_limit'
}

export interface UsageAlert {
  id: string
  budgetId: string
  type: 'token_warning' | 'budget_warning' | 'hard_cap_reached' | 'quota_exceeded'
  message: string
  threshold: number
  currentValue: number
  timestamp: Date
  acknowledged: boolean
}

export class CostControlService {
  private log: FastifyBaseLogger

  constructor(log: FastifyBaseLogger) {
    this.log = log
  }

  private get budgetRepo(): Repository<Budget> {
    return databaseConnection().getRepository(BudgetEntity)
  }

  private get alertRepo(): Repository<UsageAlertSchema> {
    return databaseConnection().getRepository(UsageAlertEntity)
  }

  private toBudgetConfig(entity: Budget): BudgetConfig {
    return {
      id: entity.id,
      scope: entity.scope as 'user' | 'workspace',
      scopeId: entity.scopeId,
      name: entity.name,
      monthlyTokenQuota: entity.monthlyTokenQuota,
      monthlyBudgetUsd: entity.totalBudget,
      notifyAtPercent: entity.notifyAtPercent,
      hardCap: entity.hardCap,
      spentTokens: entity.spentTokens,
      spentUsd: entity.usedAmount,
      periodStart: entity.startDate,
      periodEnd: entity.endDate ?? new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0, 23, 59, 59),
      alertsEnabled: entity.alertsEnabled,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    }
  }

  private toUsageAlert(entity: UsageAlertSchema): UsageAlert {
    return {
      id: entity.id,
      budgetId: entity.budgetId,
      type: entity.alertType as UsageAlert['type'],
      message: entity.message,
      threshold: entity.threshold,
      currentValue: entity.currentValue,
      timestamp: entity.firedAt ?? entity.createdAt,
      acknowledged: entity.acknowledgedAt != null,
    }
  }

  async createBudget(params: {
    scope: 'user' | 'workspace'
    scopeId: string
    name: string
    monthlyTokenQuota: number
    monthlyBudgetUsd: number
    notifyAtPercent?: number
    hardCap?: boolean
    alertsEnabled?: boolean
  }): Promise<BudgetConfig> {
    const now = new Date()
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

    const entity = await this.budgetRepo.save({
      id: `bud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      scope: params.scope,
      scopeId: params.scopeId,
      name: params.name,
      totalBudget: params.monthlyBudgetUsd,
      usedAmount: 0,
      currency: 'USD',
      period: 'monthly',
      startDate: periodStart,
      endDate: periodEnd,
      isActive: true,
      alertsEnabled: params.alertsEnabled ?? true,
      monthlyTokenQuota: params.monthlyTokenQuota,
      spentTokens: 0,
      notifyAtPercent: params.notifyAtPercent ?? 80,
      hardCap: params.hardCap ?? false,
      modelQuotas: {},
    } as unknown as Budget)

    this.log.info({ budgetId: entity.id, scope: params.scope }, '[CostControls] Budget created')
    return this.toBudgetConfig(entity)
  }

  async recordUsage(params: {
    budgetId: string
    tokens: number
    cost: number
    model: string
  }): Promise<void> {
    await this.budgetRepo.manager.transaction(async (manager) => {
      const bRepo = manager.getRepository(BudgetEntity)
      
      // Acquire a pessimistic write lock on the budget row to prevent concurrent cost overwrites
      const lockedEntity = await bRepo.findOne({
        where: { id: params.budgetId },
        lock: { mode: 'pessimistic_write' }
      })
      if (!lockedEntity) return

      const spentTokens = lockedEntity.spentTokens + params.tokens
      const usedAmount = lockedEntity.usedAmount + params.cost
      const modelQuotas = lockedEntity.modelQuotas || {}
      const modelData = modelQuotas[params.model] ?? { used: 0, quota: lockedEntity.monthlyTokenQuota }
      modelData.used += params.tokens
      modelQuotas[params.model] = modelData

      await bRepo.update(params.budgetId, {
        usedAmount,
        spentTokens,
        modelQuotas,
      } as unknown as Partial<Budget>)

      const refreshedEntity = await bRepo.findOneBy({ id: params.budgetId })
      if (refreshedEntity && refreshedEntity.alertsEnabled) {
        await this.checkThresholds(refreshedEntity, manager)
      }
    })
  }

  private async getOrCreateQuota(budgetId: string, model: string): Promise<TokenQuota> {
    const entity = await this.budgetRepo.findOneBy({ id: budgetId })
    if (!entity) {
      return {
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        budgetId,
        model,
        quotaTokens: 100000,
        usedTokens: 0,
        resetPeriod: 'monthly',
      }
    }

    const modelQuotas = entity.modelQuotas
    const existing = modelQuotas[model]
    if (existing) {
      return {
        id: `q_${entity.id}_${model}`,
        budgetId: entity.id,
        model,
        quotaTokens: existing.quota,
        usedTokens: existing.used,
        resetPeriod: 'monthly',
      }
    }

    const quota: TokenQuota = {
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      budgetId,
      model,
      quotaTokens: entity.monthlyTokenQuota,
      usedTokens: 0,
      resetPeriod: 'monthly',
    }
    modelQuotas[model] = { used: 0, quota: quota.quotaTokens }
    await this.budgetRepo.update(budgetId, {
      modelQuotas,
    } as unknown as Partial<Budget>)
    return quota
  }

  private async checkThresholds(budget: Budget, manager?: any): Promise<void> {
    const spentTokens = budget.spentTokens
    const monthlyTokenQuota = budget.monthlyTokenQuota
    const notifyAtPercent = budget.notifyAtPercent
    const hardCap = budget.hardCap
    if (!budget.alertsEnabled) return

    const usagePct = monthlyTokenQuota > 0 ? (spentTokens / monthlyTokenQuota) * 100 : 0

    if (usagePct >= 100 && hardCap) {
      await this.createAlert({
        budgetId: budget.id,
        type: 'hard_cap_reached',
        message: `Hard cap reached for budget '${budget.name}'. Further usage blocked.`,
        threshold: 100,
        currentValue: usagePct,
      }, manager)
    } else if (usagePct >= notifyAtPercent) {
      await this.createAlert({
        budgetId: budget.id,
        type: 'budget_warning',
        message: `Budget '${budget.name}' at ${usagePct.toFixed(1)}% usage. Consider upgrading.`,
        threshold: notifyAtPercent,
        currentValue: usagePct,
      }, manager)
    }

    const budgetPct = budget.totalBudget > 0 ? (budget.usedAmount / budget.totalBudget) * 100 : 0

    if (budgetPct >= notifyAtPercent) {
      await this.createAlert({
        budgetId: budget.id,
        type: 'budget_warning',
        message: `Budget '${budget.name}' spent $${budget.usedAmount.toFixed(2)} of $${budget.totalBudget.toFixed(2)}.`,
        threshold: notifyAtPercent,
        currentValue: budgetPct,
      }, manager)
    }
  }

  private async createAlert(params: {
    budgetId: string
    type: UsageAlert['type']
    message: string
    threshold: number
    currentValue: number
  }, manager?: any): Promise<void> {
    const now = new Date()
    const alertId = `alert_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

    const saveFn = manager
      ? manager.getRepository(UsageAlertEntity).save.bind(manager.getRepository(UsageAlertEntity))
      : this.alertRepo.save.bind(this.alertRepo)

    await saveFn({
      id: alertId,
      budgetId: params.budgetId,
      alertType: params.type,
      message: params.message,
      threshold: params.threshold,
      currentValue: params.currentValue,
      state: params.type,
      firedAt: now,
      acknowledgedAt: null,
      acknowledgedBy: null,
    } as unknown as UsageAlertSchema)

    this.log.warn({ budgetId: params.budgetId, alertType: params.type }, '[CostControls] Alert triggered')
  }

  async getBudget(budgetId: string): Promise<BudgetConfig | null> {
    const entity = await this.budgetRepo.findOneBy({ id: budgetId })
    return entity ? this.toBudgetConfig(entity) : null
  }

  async listBudgets(scope: 'user' | 'workspace', scopeId: string): Promise<BudgetConfig[]> {
    const entities = await this.budgetRepo.find({ where: { scope, scopeId } })
    return entities.map(e => this.toBudgetConfig(e))
  }

  async getForecast(budgetId: string): Promise<CostForecast | null> {
    const entity = await this.budgetRepo.findOneBy({ id: budgetId })
    if (!entity) return null

    const spentUsd = entity.usedAmount
    const monthlyBudgetUsd = entity.totalBudget

    const daysSinceStart = Math.max(1, (Date.now() - entity.startDate.getTime()) / (1000 * 60 * 60 * 24))
    const endDate = entity.endDate ?? new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0, 23, 59, 59)
    const daysRemaining = Math.max(0, (endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    const dailyAverage = spentUsd / daysSinceStart
    const projectedMonthly = dailyAverage * 30
    const remainingBudget = monthlyBudgetUsd - spentUsd
    const estimatedOverage = Math.max(0, projectedMonthly - monthlyBudgetUsd)

    let recommendation: CostForecast['recommendation'] = 'on_track'
    if (projectedMonthly > monthlyBudgetUsd * 1.1) recommendation = 'over_limit'
    else if (projectedMonthly > monthlyBudgetUsd * 0.8) recommendation = 'caution'

    return {
      budgetId,
      currentSpend: spentUsd,
      dailyAverage,
      projectedMonthly,
      remainingBudget,
      estimatedOverage,
      daysRemaining: Math.floor(daysRemaining),
      recommendation,
    }
  }

  async getAlerts(budgetId: string, includeAcknowledged = false): Promise<UsageAlert[]> {
    const entities = await this.alertRepo.find({ where: { budgetId } })
    let alerts = entities.map(e => this.toUsageAlert(e))
    if (!includeAcknowledged) {
      alerts = alerts.filter(a => !a.acknowledged)
    }
    return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  async acknowledgeAlert(alertId: string): Promise<boolean> {
    const entity = await this.alertRepo.findOneBy({ id: alertId })
    if (!entity) return false
    await this.alertRepo.update(alertId, { acknowledgedAt: new Date() } as unknown as Partial<UsageAlertSchema>)
    return true
  }

  async checkUsageAllowed(budgetId: string, tokens: number, cost: number): Promise<{ allowed: boolean; reason?: string }> {
    const entity = await this.budgetRepo.findOneBy({ id: budgetId })
    if (!entity) return { allowed: true }

    const hardCap = entity.hardCap
    const spentTokens = entity.spentTokens
    const monthlyTokenQuota = entity.monthlyTokenQuota

    if (hardCap) {
      if (spentTokens + tokens > monthlyTokenQuota) {
        return { allowed: false, reason: `Token quota exceeded (${spentTokens}/${monthlyTokenQuota})` }
      }
      if (entity.usedAmount + cost > entity.totalBudget) {
        return { allowed: false, reason: `Budget exceeded ($${entity.usedAmount.toFixed(2)}/$${entity.totalBudget.toFixed(2)})` }
      }
    }

    return { allowed: true }
  }
}

export const costControlService = (log: FastifyBaseLogger) => new CostControlService(log)
