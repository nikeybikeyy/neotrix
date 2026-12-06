import { AsyncLocalStorage } from 'async_hooks'
import { FastifyPluginAsync } from 'fastify'
import { trace, Span, SpanStatusCode, context, propagation } from '@opentelemetry/api'
import fp from 'fastify-plugin'

const asyncLocalStorage = new AsyncLocalStorage<{ traceId: string }>()

export const traceMiddleware: FastifyPluginAsync = fp(async (fastify) => {
  fastify.addHook('onRequest', async (request, reply) => {
    const tracer = trace.getTracer('neotrix')
    const span = tracer.startSpan(`${request.method} ${request.routeOptions?.url ?? request.url}`, {
      attributes: {
        'http.method': request.method,
        'http.url': request.url,
        'request.id': request.id,
      },
    })

    const traceId = span.spanContext().traceId

    reply.header('x-trace-id', traceId)

    asyncLocalStorage.enterWith({ traceId })

    request.traceId = traceId

    reply.then(
      () => {
        span.setAttribute('http.status_code', reply.statusCode)
        if (reply.statusCode >= 400) {
          span.setStatus({ code: SpanStatusCode.ERROR })
        } else {
          span.setStatus({ code: SpanStatusCode.OK })
        }
        span.end()
      },
      (err) => {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: err instanceof Error ? err.message : 'Unknown error',
        })
        span.recordException(err instanceof Error ? err : new Error(String(err)))
        span.end()
      },
    )
  })
})

export async function withSpan<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const tracer = trace.getTracer('neotrix')
  return tracer.startActiveSpan(name, async (span: Span) => {
    try {
      const result = await fn()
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

export function getTraceId(): string | undefined {
  return asyncLocalStorage.getStore()?.traceId
}

export function injectTraceHeaders(headers: Record<string, string>): void {
  const currentCtx = context.active()
  propagation.inject(currentCtx, headers, {
    set: (carrier, key, value) => {
      carrier[key] = value
    },
  })
}

declare module 'fastify' {
  interface FastifyRequest {
    traceId?: string
  }
}
