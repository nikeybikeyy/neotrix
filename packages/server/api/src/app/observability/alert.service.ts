import { FastifyBaseLogger } from 'fastify'

export type AlertSeverity = 'critical' | 'warning' | 'info'
export type AlertStatus = 'firing' | 'acknowledged' | 'resolved'

export interface AlertRule {
  id: string
  name: string
  description: string
  metric: string
  condition: 'gt' | 'lt' | 'eq' | 'gte' | 'lte'
  threshold: number
  duration: number
  severity: AlertSeverity
  channels: string[]
  enabled: boolean
}

export interface AlertEvent {
  id: string
  ruleId: string
  ruleName: string
  severity: AlertSeverity
  status: AlertStatus
  message: string
  metric: string
  value: number
  threshold: number
  triggeredAt: Date
  resolvedAt?: Date
  acknowledgedAt?: Date
  acknowledgedBy?: string
}

export interface AlertChannel {
  type: 'log' | 'webhook' | 'email'
  target: string
  enabled: boolean
}

export class AlertService {
  private rules = new Map<string, AlertRule>()
  private events = new Map<string, AlertEvent[]>()
  private channels: AlertChannel[] = []
  private log: FastifyBaseLogger

  constructor(log: FastifyBaseLogger) {
    this.log = log
    this.channels.push({ type: 'log', target: 'internal', enabled: true })
  }

  createRule(rule: Omit<AlertRule, 'id'>): AlertRule {
    const newRule: AlertRule = {
      ...rule,
      id: `rule_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    }
    this.rules.set(newRule.id, newRule)
    this.log.info({ ruleId: newRule.id, metric: rule.metric }, '[Alert] Rule created')
    return newRule
  }

  updateRule(ruleId: string, updates: Partial<AlertRule>): AlertRule | null {
    const rule = this.rules.get(ruleId)
    if (!rule) return null
    Object.assign(rule, updates)
    return rule
  }

  deleteRule(ruleId: string): boolean {
    return this.rules.delete(ruleId)
  }

  getRule(ruleId: string): AlertRule | null {
    return this.rules.get(ruleId) ?? null
  }

  listRules(): AlertRule[] {
    return [...this.rules.values()]
  }

  async evaluateMetric(metric: string, value: number): Promise<void> {
    for (const rule of this.rules.values()) {
      if (!rule.enabled || rule.metric !== metric) continue

      const triggered = this.evaluateCondition(value, rule.condition, rule.threshold)
      if (!triggered) continue

      await this.fireAlert(rule, value)
    }
  }

  private evaluateCondition(value: number, condition: AlertRule['condition'], threshold: number): boolean {
    switch (condition) {
      case 'gt': return value > threshold
      case 'lt': return value < threshold
      case 'gte': return value >= threshold
      case 'lte': return value <= threshold
      case 'eq': return value === threshold
    }
  }

  private async fireAlert(rule: AlertRule, value: number): Promise<void> {
    const alert: AlertEvent = {
      id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ruleId: rule.id,
      ruleName: rule.name,
      severity: rule.severity,
      status: 'firing',
      message: `${rule.name}: ${value} ${rule.condition} ${rule.threshold} — ${rule.description}`,
      metric: rule.metric,
      value,
      threshold: rule.threshold,
      triggeredAt: new Date(),
    }

    const existing = this.events.get(rule.id) ?? []
    const firing = existing.filter(e => e.status === 'firing')
    if (firing.length > 0) return

    existing.push(alert)
    this.events.set(rule.id, existing)

    for (const channel of this.channels) {
      if (!channel.enabled) continue
      this.dispatchAlert(alert, channel)
    }
  }

  private dispatchAlert(alert: AlertEvent, channel: AlertChannel): void {
    switch (channel.type) {
      case 'log':
        this.log.error({ alertId: alert.id, severity: alert.severity, rule: alert.ruleName }, `[ALERT] ${alert.message}`)
        break
      case 'webhook':
        // Webhook dispatch would go here
        break
      case 'email':
        // Email dispatch would go here
        break
    }
  }

  async acknowledgeAlert(alertId: string, by?: string): Promise<boolean> {
    for (const alerts of this.events.values()) {
      const alert = alerts.find(a => a.id === alertId)
      if (alert) {
        alert.status = 'acknowledged'
        alert.acknowledgedAt = new Date()
        alert.acknowledgedBy = by
        return true
      }
    }
    return false
  }

  async resolveAlert(alertId: string): Promise<boolean> {
    for (const alerts of this.events.values()) {
      const alert = alerts.find(a => a.id === alertId)
      if (alert) {
        alert.status = 'resolved'
        alert.resolvedAt = new Date()
        this.log.info({ alertId }, '[Alert] Alert resolved')
        return true
      }
    }
    return false
  }

  getAlerts(ruleId?: string, status?: AlertStatus): AlertEvent[] {
    const all: AlertEvent[] = []
    for (const alerts of this.events.values()) {
      all.push(...alerts)
    }

    let filtered = all
    if (ruleId) filtered = filtered.filter(a => a.ruleId === ruleId)
    if (status) filtered = filtered.filter(a => a.status === status)

    return filtered.sort((a, b) => b.triggeredAt.getTime() - a.triggeredAt.getTime())
  }

  addChannel(channel: AlertChannel): void {
    this.channels.push(channel)
  }
}

export const alertService = (log: FastifyBaseLogger) => new AlertService(log)
