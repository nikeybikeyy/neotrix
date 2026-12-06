import { trace, SpanStatusCode, context, propagation } from '@opentelemetry/api'

export function createQueueTracingMiddleware() {
  return {
    wrapProcessor<T>(queueName: string, processor: (job: { id: string; name: string; data: Record<string, unknown>; attemptsMade: number }) => Promise<T>): (job: { id: string; name: string; data: Record<string, unknown>; attemptsMade: number }) => Promise<T> {
      return async (job) => {
        const tracer = trace.getTracer('neotrix-queue')
        const span = tracer.startSpan(`queue.process.${queueName}`, {
          attributes: {
            'queue.name': queueName,
            'job.id': job.id,
            'job.name': job.name,
            'job.attempts': job.attemptsMade,
          },
        })

        const jobContext = job.data?.traceContext
        if (jobContext) {
          const ctx = propagation.extract(context.active(), jobContext as Record<string, string>)
          return context.with(ctx, async () => {
            try {
              const result = await processor(job)
              span.setStatus({ code: SpanStatusCode.OK })
              span.setAttribute('job.result', JSON.stringify(result))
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

        try {
          const result = await processor(job)
          span.setStatus({ code: SpanStatusCode.OK })
          span.setAttribute('job.result', JSON.stringify(result))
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
      }
    },

    createJobData(data: Record<string, unknown>): Record<string, unknown> {
      const headers: Record<string, string> = {}
      propagation.inject(context.active(), headers, {
        set: (carrier, key, value) => {
          carrier[key] = value
        },
      })
      return {
        ...data,
        traceContext: headers,
      }
    },
  }
}

export function wrapQueue(name: string, queue: { process: Function; add: Function }): { process: Function; add: Function } {
  const middleware = createQueueTracingMiddleware()

  return {
    ...queue,
    process: (processor: Function) => {
      return queue.process(middleware.wrapProcessor(name, processor))
    },
    add: (name: string, data: Record<string, unknown>, opts?: unknown) => {
      return queue.add(name, middleware.createJobData(data), opts)
    },
  }
}
