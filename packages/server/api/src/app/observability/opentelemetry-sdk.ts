import { NodeSDK } from '@opentelemetry/sdk-node'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http'
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express'
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base'
import { Resource } from '@opentelemetry/resources'
import { SEMRESATTRS_SERVICE_NAME } from '@opentelemetry/semantic-conventions'
import { trace, Span, SpanStatusCode } from '@opentelemetry/api'

let sdk: NodeSDK | null = null
let initialized = false

export function initTelemetry(serviceName: string): () => Promise<void> {
  const otlpEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces'

  const traceExporter = new OTLPTraceExporter({
    url: otlpEndpoint,
  })

  const spanProcessor = new BatchSpanProcessor(traceExporter)

  sdk = new NodeSDK({
    resource: new Resource({
      [SEMRESATTRS_SERVICE_NAME]: serviceName,
    }),
    spanProcessor,
    traceExporter,
    instrumentations: [
      new HttpInstrumentation(),
      new ExpressInstrumentation(),
    ],
  })

  sdk.start()
  initialized = true

  return async () => {
    await sdk?.shutdown()
    initialized = false
    sdk = null
  }
}

export function startActiveSpan<T>(name: string, fn: (span: Span) => Promise<T>): Promise<T> {
  const tracer = trace.getTracer('neotrix')
  return tracer.startActiveSpan(name, async (span: Span) => {
    try {
      const result = await fn(span)
      span.setStatus({ code: SpanStatusCode.OK })
      return result
    } catch (err) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: err instanceof Error ? err.message : 'Unknown error',
      })
      span.recordException(err instanceof Error ? err : new Error(String(err)))
      throw err
    } finally {
      span.end()
    }
  })
}

export const telemetry = {
  init: (serviceName: string): void => {
    initTelemetry(serviceName)
  },
  shutdown: async (): Promise<void> => {
    if (sdk) {
      await sdk.shutdown()
      initialized = false
      sdk = null
    }
  },
  isInitialized: (): boolean => initialized,
}
