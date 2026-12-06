import { createHash } from 'crypto'
import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../lib/prisma/prisma-service'

const PENDING_WAIT_MS = 8_000
const PENDING_POLL_MS = 400

export function computeIdempotencyKey(
  runId: string,
  nodeId: string,
  input: Record<string, unknown>,
): string {
  const stableInput = JSON.stringify(
    Object.fromEntries(Object.entries(input).sort(([a], [b]) => a.localeCompare(b))),
  )
  return createHash('sha256')
    .update(`${runId}:${nodeId}:${stableInput}`)
    .digest('hex')
}

export async function safeToolExecution<T>(
  {
    runId,
    nodeId,
    input,
    log,
  }: {
    runId: string
    nodeId: string
    input: Record<string, unknown>
    log: FastifyBaseLogger
  },
  executeFn: () => Promise<T>,
): Promise<T> {
  const prisma = getPrismaClient()
  const idempotencyKey = computeIdempotencyKey(runId, nodeId, input)

  const existing = await prisma.stepExecution.findUnique({
    where: { executionHash: idempotencyKey },
  })

  if (existing) {
    if (existing.sideEffectCompletedAt) {
      log.info({ runId, nodeId, idempotencyKey }, '[Idempotency] Cache HIT — returning stored result.')
      return existing as unknown as T
    }
    throw new Error(`[Idempotency] Tool "${nodeId}" previously failed.`)
  }

  try {
    await prisma.stepExecution.create({
      data: {
        runId,
        stepId: nodeId,
        executionHash: idempotencyKey,
      },
    })
  } catch (insertErr: any) {
    if (insertErr?.code === 'P2002') {
      log.warn({ runId, nodeId }, '[Idempotency] Concurrent insert conflict')
      const existing = await prisma.stepExecution.findUnique({
        where: { executionHash: idempotencyKey },
      })
      if (existing?.sideEffectCompletedAt) {
        return existing as unknown as T
      }
    }
    throw insertErr
  }

  const startMs = Date.now()
  try {
    const result = await executeFn()
    await prisma.stepExecution.update({
      where: { executionHash: idempotencyKey },
      data: { sideEffectCompletedAt: new Date() },
    })
    log.info({ runId, nodeId, durationMs: Date.now() - startMs, idempotencyKey }, '[Idempotency] Tool executed')
    return result
  } catch (execErr: any) {
    log.error({ runId, nodeId, error: execErr.message }, '[Idempotency] Tool execution failed')
    throw execErr
  }
}
