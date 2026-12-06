import { Queue, Worker, Job } from 'bullmq'
import IORedis from 'ioredis'
import { FastifyBaseLogger } from 'fastify'
import { ntId, NeotrixAgent, WebsocketClientEvent } from '@neotrix/shared'
import { buildRedisUrl } from '../database/redis-url'
import { createQueueTracingMiddleware } from '../observability/queue-tracing'
import { getPrismaClient } from '../lib/prisma/prisma-service'
import { agentPubSub } from './agent-pubsub'
import { buildDeterminizedContext } from './agent-context-engine'
import { runAgentExecutionGraph } from './agent-worker-execution'
import { websocketService } from '../core/websockets.service'

import { Connection, Client } from '@temporalio/client'
import { agentExecutionWorkflow } from './workflows/agent-workflow'

const QUEUE_NAME = 'neotrix-agent-execution-queue'

interface AgentRunJobData {
    runId: string
    agentId: string
    projectId: string
    compiledFlowVersionId: string
    input: any
    contextStr: string
}

let queue: Queue | undefined
let worker: Worker | undefined
let redisConnection: IORedis | undefined
const runToTaskCache = new Map<string, { taskId: string | null; projectId: string }>()
const MAX_CACHE_SIZE = 5000

const getRedisConnection = (): IORedis => {
    if (!redisConnection) {
        redisConnection = new IORedis(buildRedisUrl(), { maxRetriesPerRequest: null })
    }
    return redisConnection
}

const getQueue = (): Queue => {
    if (!queue) {
        queue = new Queue(QUEUE_NAME, { connection: getRedisConnection() })
    }
    return queue
}

export const agentExecutionQueue = (log: FastifyBaseLogger) => ({
    getQueue,

    /** Publishes an execution event to Redis Pub/Sub, DB, AND WebSocket for live Kanban cards. */
    async emitEvent(runId: string, type: string, payload: any) {
        const eventData = {
            type,
            timestamp: new Date().toISOString(),
            ...payload,
        }

        // 1. Redis PubSub (SSE stream for execution inspector)
        await agentPubSub(log).publishEvent(runId, eventData)

        // 2. Persist log entry to Prisma AgentRun
        try {
            const prisma = getPrismaClient()
            const run = await prisma.agentRun.findUnique({ where: { id: runId } })
            if (run) {
                const currentLogs = Array.isArray(run.logs) ? run.logs : []
                currentLogs.push({ type, timestamp: new Date().toISOString(), ...payload })
                await prisma.agentRun.update({
                    where: { id: runId },
                    data: { logs: currentLogs },
                })
            }
        } catch (err) {
            log.error({ err, runId }, '[ExecutionQueue] Failed to persist log step to AgentRun DB')
        }

        // 3. WebSocket relay for live Kanban cards
        try {
            const prisma = getPrismaClient()
            let cached = runToTaskCache.get(runId)
            if (!cached) {
                const task = await prisma.agentTask.findFirst({ where: { linkedRunId: runId } })
                const run = await prisma.agentRun.findUnique({ where: { id: runId } })
                let pId = task?.workspaceId || ''
                if (!pId && run) {
                    const agent = await prisma.aIAgent.findUnique({ where: { id: run.agentId } })
                    if (agent) pId = agent.workspaceId
                }
                cached = { taskId: task?.id || null, projectId: pId }
                if (runToTaskCache.size >= MAX_CACHE_SIZE) {
                    const firstKey = runToTaskCache.keys().next().value
                    if (firstKey) runToTaskCache.delete(firstKey)
                }
                runToTaskCache.set(runId, cached)
                setTimeout(() => runToTaskCache.delete(runId), 600_000)
            }

            if (cached.projectId) {
                websocketService.to(cached.projectId).emit(
                    WebsocketClientEvent.AGENT_TASK_EXECUTION,
                    { runId, taskId: cached.taskId, ...eventData }
                )
            }
        } catch (wsErr) {
            log.warn({ wsErr, runId }, '[ExecutionQueue] WebSocket relay failed (non-critical)')
        }
    },

    /** API layer calls this to durably submit an execution, bypassing direct LLM calls. */
    async enqueueRun({
        agent,
        projectId,
        input,
        sessionId,
        priority,
    }: {
        agent: NeotrixAgent
        projectId: string
        input: any
        sessionId?: string
        priority?: 'high' | 'medium' | 'low'
    }): Promise<string> {
        if (!agent.compiledFlowVersionId) {
            throw new Error(
                `Agent "${agent.id}" has no compiledFlowVersionId. Run PATCH /agents/:id to trigger DAG compilation first.`,
            )
        }

        // 1. Freeze context deterministically
        const { contextStr } = await buildDeterminizedContext({ agent, projectId, sessionId })

        // 2. Create AgentRun record (pending) via TypeORM
        const runRepo = getPrismaClient().agentRun
        const runId = ntId()
        await runRepo.save({
            id: runId,
            agentId: agent.id,
            compiledFlowVersionId: agent.compiledFlowVersionId,
            status: 'PENDING',
            input,
            contextStr,
            logs: [],
            metrics: { startEnqueueTime: Date.now() },
            created: new Date().toISOString(),
            updated: new Date().toISOString(),
        })

        // 3. Dispatch to Temporal Workflow (Durable Execution)
        let temporalClient: Client;
        try {
            const connection = await Connection.connect({ address: 'localhost:7233' });
            temporalClient = new Client({ connection });
        } catch (err) {
            log.warn('[ExecutionQueue] Temporal not running locally, falling back to db log only for now.');
            throw err;
        }

        const workflowId = `agent-run-${runId}`;
        const inputString = typeof input === 'string' ? input : ((input as any)?.message as string ?? JSON.stringify(input));

        await temporalClient.workflow.start(agentExecutionWorkflow, {
            taskQueue: 'agent-execution-queue',
            workflowId,
            args: [{
                runId,
                agentId: agent.id,
                projectId,
                inputString,
                sessionId
            }],
        });

        // 4. Tie Temporal WorkflowId to the run record
        await runRepo.updateMany({ where: { id: runId }, data: { jobId: workflowId, updated: new Date().toISOString() } })

        log.info({ runId, workflowId, agentId: agent.id }, '[ExecutionQueue] Temporal Workflow started durably.')
        return runId
    },

    // BullMQ initWorker removed; see temporal-worker.ts
    async close(): Promise<void> {
        if (redisConnection) {
            await redisConnection.quit()
            redisConnection = undefined
        }
        if (queue) {
            await queue.close()
            queue = undefined
        }
    },
})
