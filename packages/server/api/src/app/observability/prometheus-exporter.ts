type LabelValues = Record<string, string | number>

interface CounterMetric {
  name: string
  help: string
  labels: string[]
  values: Map<string, number>
}

interface GaugeMetric {
  name: string
  help: string
  labels: string[]
  values: Map<string, number>
}

interface HistogramMetric {
  name: string
  help: string
  labels: string[]
  buckets: number[]
  values: Map<string, { buckets: Map<string, number>, sum: number, count: number }>
}

class PrometheusRegistry {
  private counters = new Map<string, CounterMetric>()
  private gauges = new Map<string, GaugeMetric>()
  private histograms = new Map<string, HistogramMetric>()

  createCounter(name: string, help: string, labels: string[] = []): CounterMetric {
    const existing = this.counters.get(name)
    if (existing) return existing
    const metric: CounterMetric = { name, help, labels, values: new Map() }
    this.counters.set(name, metric)
    return metric
  }

  createGauge(name: string, help: string, labels: string[] = []): GaugeMetric {
    const existing = this.gauges.get(name)
    if (existing) return existing
    const metric: GaugeMetric = { name, help, labels, values: new Map() }
    this.gauges.set(name, metric)
    return metric
  }

  createHistogram(name: string, help: string, labels: string[] = [], buckets: number[] = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000]): HistogramMetric {
    const existing = this.histograms.get(name)
    if (existing) return existing
    const metric: HistogramMetric = { name, help, labels, buckets, values: new Map() }
    this.histograms.set(name, metric)
    return metric
  }

  incCounter(name: string, labels: LabelValues = {}, value = 1): void {
    const metric = this.counters.get(name)
    if (!metric) return
    const key = metric.labels.map(l => `${l}:${labels[l] ?? ''}`).join(',')
    const current = metric.values.get(key) ?? 0
    metric.values.set(key, current + value)
  }

  setGauge(name: string, value: number, labels: LabelValues = {}): void {
    const metric = this.gauges.get(name)
    if (!metric) return
    const key = metric.labels.map(l => `${l}:${labels[l] ?? ''}`).join(',')
    metric.values.set(key, value)
  }

  incGauge(name: string, labels: LabelValues = {}, value = 1): void {
    const metric = this.gauges.get(name)
    if (!metric) return
    const key = metric.labels.map(l => `${l}:${labels[l] ?? ''}`).join(',')
    const current = metric.values.get(key) ?? 0
    metric.values.set(key, current + value)
  }

  decGauge(name: string, labels: LabelValues = {}, value = 1): void {
    const metric = this.gauges.get(name)
    if (!metric) return
    const key = metric.labels.map(l => `${l}:${labels[l] ?? ''}`).join(',')
    const current = metric.values.get(key) ?? 0
    metric.values.set(key, current - value)
  }

  observeHistogram(name: string, value: number, labels: LabelValues = {}): void {
    const metric = this.histograms.get(name)
    if (!metric) return
    const key = metric.labels.map(l => `${l}:${labels[l] ?? ''}`).join(',')

    let entry = metric.values.get(key)
    if (!entry) {
      const bucketMap = new Map<string, number>()
      for (const b of metric.buckets) {
        bucketMap.set(String(b), 0)
      }
      bucketMap.set('+Inf', 0)
      entry = { buckets: bucketMap, sum: 0, count: 0 }
      metric.values.set(key, entry)
    }

    entry.count++
    entry.sum += value

    for (const b of metric.buckets) {
      if (value <= b) {
        entry.buckets.set(String(b), (entry.buckets.get(String(b)) ?? 0) + 1)
      }
    }
    entry.buckets.set('+Inf', (entry.buckets.get('+Inf') ?? 0) + 1)
  }

  metrics(): string {
    const lines: string[] = []

    for (const metric of this.counters.values()) {
      lines.push(`# HELP ${metric.name} ${metric.help}`)
      lines.push(`# TYPE ${metric.name} counter`)
      for (const [key, value] of metric.values) {
        if (key) {
          const parts = key.split(',').map(k => {
            const [label, ...vals] = k.split(':')
            return `${label}="${vals.join(':')}"`
          })
          lines.push(`${metric.name}{${parts.join(',')}} ${value}`)
        } else {
          lines.push(`${metric.name} ${value}`)
        }
      }
    }

    for (const metric of this.gauges.values()) {
      lines.push(`# HELP ${metric.name} ${metric.help}`)
      lines.push(`# TYPE ${metric.name} gauge`)
      for (const [key, value] of metric.values) {
        if (key) {
          const parts = key.split(',').map(k => {
            const [label, ...vals] = k.split(':')
            return `${label}="${vals.join(':')}"`
          })
          lines.push(`${metric.name}{${parts.join(',')}} ${value}`)
        } else {
          lines.push(`${metric.name} ${value}`)
        }
      }
    }

    for (const metric of this.histograms.values()) {
      lines.push(`# HELP ${metric.name} ${metric.help}`)
      lines.push(`# TYPE ${metric.name} histogram`)
      for (const [key, entry] of metric.values) {
        const labelsStr = key ? `{${key.split(',').map(k => {
          const [label, ...vals] = k.split(':')
          return `${label}="${vals.join(':')}"`
        }).join(',')}}` : ''

        for (const [bucket, count] of entry.buckets) {
          lines.push(`${metric.name}_bucket${labelsStr}{le="${bucket}"} ${count}`)
        }
        lines.push(`${metric.name}_count${labelsStr} ${entry.count}`)
        lines.push(`${metric.name}_sum${labelsStr} ${entry.sum}`)
      }
    }

    return lines.join('\n') + '\n'
  }
}

const registry = new PrometheusRegistry()

const httpRequestsTotal = registry.createCounter('http_requests_total', 'Total HTTP requests', ['method', 'path', 'status'])
const httpRequestDurationMs = registry.createHistogram('http_request_duration_ms', 'HTTP request duration in ms', ['method', 'path'])
const aiRequestsTotal = registry.createCounter('ai_requests_total', 'Total AI requests', ['model', 'provider', 'status'])
const aiTokensTotal = registry.createCounter('ai_tokens_total', 'Total AI tokens', ['model', 'type'])
const aiRequestDurationMs = registry.createHistogram('ai_request_duration_ms', 'AI request duration in ms', ['model'])
const agentsRunsTotal = registry.createCounter('agents_runs_total', 'Total agent runs', ['status'])
const agentsActiveTotal = registry.createGauge('agents_active_total', 'Currently active agents')
const queueJobsTotal = registry.createGauge('queue_jobs_total', 'Queue jobs count', ['queue'])

export const prometheusRegistry = registry

export function recordHttpRequest(method: string, path: string, statusCode: number, durationMs: number): void {
  registry.incCounter('http_requests_total', { method, path, status: String(statusCode) })
  registry.observeHistogram('http_request_duration_ms', durationMs, { method, path })
}

export function recordAiRequest(model: string, provider: string, status: string, tokens: { input?: number; output?: number }, durationMs: number): void {
  registry.incCounter('ai_requests_total', { model, provider, status })
  if (tokens.input) {
    registry.incCounter('ai_tokens_total', { model, type: 'input' }, tokens.input)
  }
  if (tokens.output) {
    registry.incCounter('ai_tokens_total', { model, type: 'output' }, tokens.output)
  }
  registry.observeHistogram('ai_request_duration_ms', durationMs, { model })
}

export function recordAgentRun(status: string): void {
  registry.incCounter('agents_runs_total', { status })
}

export function recordQueueMetrics(queue: string, waiting: number, active: number, completed: number, failed: number): void {
  registry.setGauge('queue_jobs_total', waiting, { queue })
}

export function getMetricsContentType(): string {
  return 'text/plain; charset=utf-8'
}

export function getMetrics(): Promise<string> {
  return Promise.resolve(registry.metrics())
}
