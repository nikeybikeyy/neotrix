import { Worker, Job } from 'bullmq'
import { runWorkflow, WorkflowGraph } from './runner'
import Redis from 'ioredis'
import { buildRedisUrl } from '../database/redis-url'
import { createQueueTracingMiddleware } from '../observability/queue-tracing'

let connection: Redis | undefined
let worker: Worker | undefined

function getConnection(): Redis {
  if (!connection) {
    connection = new Redis(buildRedisUrl())
  }
  return connection
}

interface WorkflowJobData {
  runId: string
  workflowId: string
  graph: WorkflowGraph
  triggerData: any
}

export const engineWorker = (() => {
  const queueTracing = createQueueTracingMiddleware()
  const wrappedProcessor = queueTracing.wrapProcessor('workflow_runs', async (job: { id: string; name: string; data: Record<string, unknown>; attemptsMade: number }) => {
    const data = job.data as WorkflowJobData
    const { runId, workflowId, graph, triggerData } = data
    process.stdout.write(`[Engine Worker] Starting execution for Job ${job.id} (Run ${runId})\n`)

    try {
      const results = await runWorkflow(graph, triggerData)
      process.stdout.write(`[Engine Worker] Completed Run ${runId} successfully.\n`)
      return results
    } catch (err: any) {
      process.stderr.write(`[Engine Worker] Failed Run ${runId}: ${err instanceof Error ? err.message : String(err)}\n`)
      throw err
    }
  })

  worker = new Worker<WorkflowJobData>(
    'workflow_runs',
    wrappedProcessor as (job: Job<WorkflowJobData>) => Promise<any>,
    {
      connection: getConnection() as any,
      concurrency: 10
    }
  )

  worker.on('completed', (job: Job) => {
    process.stdout.write(`Workflow job ${job.id} has completed!\n`)
  })

  worker.on('failed', (job: Job | undefined, err: Error) => {
    process.stderr.write(`Workflow job ${job?.id} has failed with ${err.message}\n`)
  })

  return {
    getWorker() {
      return worker!
    },
    async close(): Promise<void> {
      if (worker) {
        await worker.close()
        worker = undefined
      }
      if (connection) {
        await connection.quit()
        connection = undefined
      }
    }
  }
})()
