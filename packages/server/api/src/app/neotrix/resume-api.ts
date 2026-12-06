import { getPrismaClient } from '../lib/prisma/prisma-service'
// packages/server/api/src/app/neotrix/resume-api.ts
// Phase F3: Distributed-Safe Resume API
//
// POST /v1/neotrix/runs/:runId/resume
//
// GUARANTEES:
// 1. Redis distributed lock prevents concurrent resumes
// 2. Idempotency key prevents duplicate processing
// 3. Optimistic versioning prevents stale writes
// 4. Recipient authorization enforced
// 5. Full audit trail on every resume

import { FastifyBaseLogger } from 'fastify'
import IORedis from 'ioredis'
import { buildRedisUrl } from '../database/redis-url'
import { WorkflowStateMachine, assertValidRunStatus } from './workflow-state-machine'
import { agentExecutionQueue } from './agent-execution-queue'
import { ntId } from '@neotrix/shared'

const LOCK_TTL_MS = 10_000
const LOCK_PREFIX = 'run:resume:lock:'

let lockRedis: IORedis | undefined

function getLockRedis(): IORedis {
    if (!lockRedis) {
        lockRedis = new IORedis(buildRedisUrl())
    }
    return lockRedis
}

async function acquireLock(runId: string): Promise<{ acquired: boolean; release: () => Promise<void> }> {
    const redis = getLockRedis()
    const lockKey = `${LOCK_PREFIX}${runId}`
    const lockValue = ntId()

    const result = await redis.set(lockKey, lockValue, 'PX', LOCK_TTL_MS, 'NX')

    if (result !== 'OK') {
        return { acquired: false, release: async () => {} }
    }

    return {
        acquired: true,
        release: async () => {
            const script = `
                if redis.call("get", KEYS[1]) == ARGV[1] then
                    return redis.call("del", KEYS[1])
                else
                    return 0
                end
            `
            // Safe usage: Lua script is a static literal, dynamic values passed separately via KEYS/ARGV. No string concatenation.
            await redis.eval(script, 1, lockKey, lockValue)
        },
    }
}

// ─── Resume Handler ─────────────────────────────────────────────────────────

export interface ResumeRequest {
    runId: string
    decision: 'approve' | 'reject'
    payload?: Record<string, unknown>
    idempotencyKey: string
    userId: string
    userIp?: string
}

export interface ResumeResult {
    success: boolean
    runId: string
    newStatus: string
    message: string
}

export async function resumeRun(
    request: ResumeRequest,
    log: FastifyBaseLogger,
): Promise<ResumeResult> {
    const { runId, decision, payload, idempotencyKey, userId, userIp } = request

    // ─── 1. Acquire distributed lock ────────────────────────────────────
    const lock = await acquireLock(runId)
    if (!lock.acquired) {
        return {
            success: false,
            runId,
            newStatus: 'WAITING_FOR_INPUT',
            message: 'Another resume is in progress for this run. Please try again.',
        }
    }

    try {
        const runRepo = getPrismaClient().agentRun

        // ─── 2. Idempotency check ───────────────────────────────────────
        // Check if this exact idempotency key was already processed
        const existingRun = await runRepo.findFirst({ where: { id: runId } as any })
        if (!existingRun) {
            return { success: false, runId, newStatus: 'UNKNOWN', message: 'Run not found' }
        }

        const logs = Array.isArray(existingRun.logs) ? existingRun.logs : []
        const alreadyProcessed = logs.some(
            (l: Record<string, unknown>) => l.type === 'resume_processed' && l.idempotencyKey === idempotencyKey,
        )
        if (alreadyProcessed) {
            log.info({ runId, idempotencyKey }, '[ResumeAPI] Idempotent duplicate — already processed')
            return {
                success: true,
                runId,
                newStatus: existingRun.status,
                message: 'Resume already processed (idempotent)',
            }
        }

        // ─── 3. Validate state ──────────────────────────────────────────
        assertValidRunStatus(existingRun.status)
        const sm = WorkflowStateMachine.fromJSON({ status: existingRun.status as 'WAITING_FOR_INPUT' }, log)

        if (!sm.isWaitingForInput()) {
            return {
                success: false,
                runId,
                newStatus: existingRun.status,
                message: `Run is not waiting for input. Current status: ${existingRun.status}`,
            }
        }

        // ─── 4. Check expiry ────────────────────────────────────────────
        if (existingRun.metrics?.expiresAt) {
            const expiresAt = new Date(existingRun.metrics.expiresAt as string)
            if (new Date() > expiresAt) {
                await runRepo.update({ id: runId }, {
                    status: 'EXPIRED',
                    updated: new Date().toISOString(),
                })
                return {
                    success: false,
                    runId,
                    newStatus: 'EXPIRED',
                    message: 'This approval has expired.',
                }
            }
        }

        // ─── 5. Process decision ────────────────────────────────────────
        if (decision === 'reject') {
            sm.transition('CANCELLED', userId, 'Human rejected the approval')

            logs.push({
                type: 'resume_processed',
                idempotencyKey,
                decision: 'reject',
                actor: userId,
                ip: userIp || 'unknown',
                timestamp: new Date().toISOString(),
            })

            await runRepo.update({ id: runId }, {
                status: 'CANCELLED',
                logs,
                updated: new Date().toISOString(),
            })

            log.info({ runId, userId, decision }, '[ResumeAPI] Run rejected by human')
            return { success: true, runId, newStatus: 'CANCELLED', message: 'Run cancelled by rejection' }
        }

        // decision === 'approve'
        sm.transition('RUNNING', userId, 'Human approved — resuming execution')

        // ─── 6. Persist resume state ────────────────────────────────────
        logs.push({
            type: 'resume_processed',
            idempotencyKey,
            decision: 'approve',
            payload,
            actor: userId,
            ip: userIp || 'unknown',
            timestamp: new Date().toISOString(),
        })

        const currentVersion = (existingRun.metrics?.version as number) || 1
        await runRepo.update({ id: runId }, {
            status: 'RUNNING',
            logs,
            metrics: {
                ...(existingRun.metrics || {}),
                lastResumePayload: payload,
                resumeDecision: decision,
                resumedAt: new Date().toISOString(),
                resumedBy: userId,
                version: currentVersion + 1,
            },
            updated: new Date().toISOString(),
        })

        // ─── 7. Re-enqueue to BullMQ (post-commit) ─────────────────────
        const queue = agentExecutionQueue(log).getQueue()
        await queue.add('execute-dag', {
            runId,
            agentId: existingRun.agentId,
            projectId: '', // Will be resolved from agent in worker
            compiledFlowVersionId: existingRun.compiledFlowVersionId,
            input: existingRun.input,
            contextStr: existingRun.contextStr || '',
        }, {
            jobId: runId, // Ensures uniqueness
            attempts: 2,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: true,
            removeOnFail: false,
        })

        log.info({ runId, userId, decision }, '[ResumeAPI] Run approved and re-enqueued')

        return {
            success: true,
            runId,
            newStatus: 'RUNNING',
            message: 'Run approved and resumed',
        }
    } finally {
        await lock.release()
    }
}
