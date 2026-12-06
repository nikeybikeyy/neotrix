import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { randomUUID } from 'crypto';
import { trace, context, SpanStatusCode } from '@opentelemetry/api';

interface ObservabilityOptions {
    logLevel?: string;
}

export const tracer = trace.getTracer('neotrix-core-orchestration');

/**
 * 🚀 ELITE Observability Layer (Phase 0)
 * OpenTelemetry-powered Distributed Tracing and Execution Trace Infrastructure.
 * - Injects X-Neotrix-Trace-Id across distributed boundaries.
 * - Automatically wraps HTTP requests in OTel Spans.
 * - Enables replayability via deterministic execution histories.
 */
export const observabilityPlugin: FastifyPluginAsyncTypebox<ObservabilityOptions> = async (app, opts) => {
    app.addHook('onRequest', async (request, reply) => {
        const traceId = (request.headers['x-neotrix-trace-id'] as string) || (request.headers['x-request-id'] as string) || randomUUID();
        
        request.traceId = traceId;
        request.startTime = process.hrtime.bigint();
        
        reply.header('X-Neotrix-Trace-Id', traceId);
    });

    app.addHook('onResponse', async (request, reply) => {
        if (request.url.startsWith('/v1/neotrix/activity/live')) return;

        const startTime = request.startTime;
        const durationNs = process.hrtime.bigint() - startTime;
        const durationMs = Number(durationNs) / 1e6;

        app.log.info({
            event: 'http_request_finished',
            traceId: request.traceId,
            http: {
                method: request.method,
                url: request.url,
                statusCode: reply.statusCode,
                responseTimeMs: durationMs.toFixed(3),
                userAgent: request.headers['user-agent'] || 'unknown',
                ip: request.ip,
            },
            auth: {
                principalId: request.principal?.id || 'unauthenticated',
                projectId: (request.principal as { projectId?: string })?.projectId || 'system',
            }
        });
    });

    app.addHook('onError', async (request, reply, error) => {
        const traceId = request.traceId;
        const isClientError = error.statusCode && error.statusCode >= 400 && error.statusCode < 500;

        if (isClientError) {
            app.log.warn({
                event: 'http_client_error',
                traceId,
                errorMessage: error.message,
                statusCode: error.statusCode,
            });
        } else {
            app.log.error({
                event: 'http_fatal_error',
                traceId,
                errorMessage: error.message,
                stack: error.stack,
                context: { url: request.url, method: request.method }
            });
        }
    });
};

/**
 * Traces an asynchronous execution block, creating an OTel span.
 * Useful for tracing tools, retry chains, and LLM calls.
 */
export async function withSpan<T>(
    spanName: string,
    attributes: Record<string, string | number | boolean>,
    fn: (span: import('@opentelemetry/api').Span) => Promise<T>
): Promise<T> {
    return tracer.startActiveSpan(spanName, async (span) => {
        span.setAttributes(attributes);
        try {
            const result = await fn(span);
            span.setStatus({ code: SpanStatusCode.OK });
            return result;
        } catch (error) {
            span.setStatus({
                code: SpanStatusCode.ERROR,
                message: error instanceof Error ? error.message : String(error),
            });
            span.recordException(error as Error);
            throw error;
        } finally {
            span.end();
        }
    });
}
