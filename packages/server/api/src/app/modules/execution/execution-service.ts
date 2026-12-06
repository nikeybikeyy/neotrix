import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../lib/prisma/prisma-service'
import { ntId } from '@neotrix/shared'
import { Queue, Worker } from 'bullmq'
import IORedis from 'ioredis'
import { buildRedisUrl } from '../../database/redis-url'
import type { Prisma, RunStatus } from '@prisma/client'

const QUEUE_NAME = 'neotrix-agent-execution-queue'
let queue: Queue | undefined
let worker: Worker | undefined
let redisConnection: IORedis | undefined

function getRedisConnection(): IORedis {
  if (!redisConnection) {
    redisConnection = new IORedis(buildRedisUrl(), { maxRetriesPerRequest: null })
  }
  return redisConnection
}

function getQueue(): Queue {
  if (!queue) {
    queue = new Queue(QUEUE_NAME, { connection: getRedisConnection() })
  }
  return queue
}

export interface RunListOptions {
  agentId?: string
  workspaceId?: string
  status?: string
  limit?: number
  cursor?: string
}

export function agentExecutionService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async createRun(data: {
      agentId: string
      compiledFlowVersionId: string
      input: any
      contextStr: string
      workspaceId: string
    }) {
      const run = await prisma.agentRun.create({
        data: {
          agentId: data.agentId,
          compiledFlowVersionId: data.compiledFlowVersionId,
          status: 'PENDING',
          input: data.input || {},
          contextStr: data.contextStr,
          logs: [],
          metrics: { startEnqueueTime: Date.now() },
        },
      })
      return run
    },

    async updateRun(runId: string, data: Prisma.AgentRunUpdateInput) {
      return prisma.agentRun.update({
        where: { id: runId },
        data,
      })
    },

    async getRun(runId: string) {
      return prisma.agentRun.findUnique({ where: { id: runId } })
    },

    async listRuns(opts: RunListOptions) {
      const where: Prisma.AgentRunWhereInput = {}
      if (opts.agentId) where.agentId = opts.agentId
      if (opts.workspaceId) where.agent = { workspaceId: opts.workspaceId }
      if (opts.status) where.status = opts.status as RunStatus

      const limit = Math.min(opts.limit || 20, 100)
      
      const queryArgs: Prisma.AgentRunFindManyArgs = {
        where,
        orderBy: { createdAt: 'desc' },
        take: limit + 1,
      }
      
      if (opts.cursor) {
        queryArgs.cursor = { id: opts.cursor }
        queryArgs.skip = 1 // Skip the cursor itself
      }

      const runs = await prisma.agentRun.findMany(queryArgs)
      
      let nextCursor: string | undefined = undefined
      if (runs.length > limit) {
        const nextItem = runs.pop()
        nextCursor = nextItem?.id
      }
      
      return { data: runs, nextCursor }
    },

    async enqueueRun(data: {
      agentId: string
      workspaceId: string
      compiledFlowVersionId: string
      input: any
      contextStr: string
      priority?: 'high' | 'medium' | 'low'
    }): Promise<string> {
      const run = await this.createRun({
        agentId: data.agentId,
        compiledFlowVersionId: data.compiledFlowVersionId,
        input: data.input,
        contextStr: data.contextStr,
        workspaceId: data.workspaceId,
      })

      const priorityLevel = data.priority === 'high' ? 1 : data.priority === 'medium' ? 5 : 10
      const job = await getQueue().add('execute-dag', {
        runId: run.id,
        agentId: data.agentId,
        workspaceId: data.workspaceId,
        compiledFlowVersionId: data.compiledFlowVersionId,
        input: data.input,
        contextStr: data.contextStr,
      }, {
        priority: priorityLevel,
        attempts: 5,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: true,
        removeOnFail: false,
      })

      await this.updateRun(run.id, { jobId: job.id })
      return run.id
    },

    async getFailedRuns(limit = 50) {
      return prisma.agentRun.findMany({
        where: { status: 'FAILED' },
        orderBy: { updatedAt: 'desc' },
        take: Math.min(limit, 200),
      })
    },

    async close() {
      if (worker) { await worker.close(); worker = undefined }
      if (redisConnection) { await redisConnection.quit(); redisConnection = undefined }
      if (queue) { await queue.close(); queue = undefined }
    },
  }
}
