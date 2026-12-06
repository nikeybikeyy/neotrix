import { FastifyBaseLogger } from 'fastify'
import { trace, SpanStatusCode } from '@opentelemetry/api'
import { DataSource, Logger as TypeOrmLogger } from 'typeorm'

const SLOW_QUERY_THRESHOLD_MS = 100

export function createDbTracingMiddleware(): TypeOrmLogger {
  return {
    logQuery(query: string, parameters?: unknown[]): void {
      const tracer = trace.getTracer('neotrix-db')
      const span = tracer.startSpan('db.query', {
        attributes: {
          'db.statement': query,
          'db.type': 'sql',
        },
      })

      const startTime = Date.now()

      process.nextTick(() => {
        const duration = Date.now() - startTime
        span.setAttribute('db.duration_ms', duration)

        if (duration > SLOW_QUERY_THRESHOLD_MS) {
          span.setAttribute('db.slow_query', true)
          span.addEvent('slow query detected', {
            threshold: String(SLOW_QUERY_THRESHOLD_MS),
            duration: String(duration),
          })
        }

        span.setStatus({ code: SpanStatusCode.OK })
        span.end()
      })
    },

    logQueryError(error: string, query: string, parameters?: unknown[]): void {
      const tracer = trace.getTracer('neotrix-db')
      const span = tracer.startSpan('db.query.error', {
        attributes: {
          'db.statement': query,
          'db.type': 'sql',
          'db.error': error,
        },
      })

      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error,
      })
      span.end()
    },

    logQuerySlow(time: number, query: string, parameters?: unknown[]): void {
      const tracer = trace.getTracer('neotrix-db')
      const span = tracer.startSpan('db.query.slow', {
        attributes: {
          'db.statement': query,
          'db.type': 'sql',
          'db.duration_ms': time,
          'db.slow_query': true,
        },
      })

      span.setStatus({ code: SpanStatusCode.OK })
      span.addEvent('slow query', {
        duration: String(time),
        threshold: String(SLOW_QUERY_THRESHOLD_MS),
      })
      span.end()
    },

    logMigration(message: string): void {
      const tracer = trace.getTracer('neotrix-db')
      const span = tracer.startSpan('db.migration', {
        attributes: {
          'db.statement': message,
          'db.type': 'migration',
        },
      })
      span.setStatus({ code: SpanStatusCode.OK })
      span.end()
    },

    logSchemaBuild(message: string): void {
      const tracer = trace.getTracer('neotrix-db')
      const span = tracer.startSpan('db.schema', {
        attributes: {
          'db.statement': message,
          'db.type': 'schema',
        },
      })
      span.setStatus({ code: SpanStatusCode.OK })
      span.end()
    },

    log(level: 'log' | 'info' | 'warn', message: unknown): void {
      const tracer = trace.getTracer('neotrix-db')
      const span = tracer.startSpan('db.log', {
        attributes: {
          'db.level': level,
          'db.message': String(message),
        },
      })
      span.setStatus({ code: SpanStatusCode.OK })
      span.end()
    },
  }
}

export function wrapDataSource(dataSource: DataSource, logger: FastifyBaseLogger): DataSource {
  const queryRunner = dataSource.createQueryRunner()

  const originalQuery = queryRunner.query.bind(queryRunner)
  queryRunner.query = async (query: string, parameters?: unknown[]) => {
    const tracer = trace.getTracer('neotrix-db')
    const span = tracer.startSpan('db.query.wrapped', {
      attributes: {
        'db.statement': query,
        'db.type': 'sql',
      },
    })

    const startTime = Date.now()
    try {
      const result = await originalQuery(query, parameters)
      const duration = Date.now() - startTime
      span.setAttribute('db.duration_ms', duration)

      if (duration > SLOW_QUERY_THRESHOLD_MS) {
        logger.warn({ query, duration }, '[DB] Slow query detected')
        span.setAttribute('db.slow_query', true)
      }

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
  }

  return dataSource
}
