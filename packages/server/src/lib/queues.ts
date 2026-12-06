import { Queue } from 'bullmq'
import { redis } from './redis'

// Connection config shared by all queues
const connection = redis

// ── workflow_execution ────────────────────────────────────────────────
// Runs workflow DAGs. One job per workflow trigger.
// Job data: { workflowId: string, triggerData: {}, initiatedBy: string }
// Concurrency: 5 (in worker)
export const workflowExecutionQueue = new Queue('workflow_execution', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: { count: 1000, age: 7 * 24 * 60 * 60 },
    removeOnFail: { count: 500 },
  },
})

// ── knowledge_indexing ────────────────────────────────────────────────
// Processes uploaded files and URLs into vector chunks.
// Job data: { knowledgeItemId: string }
// Concurrency: 3 (large files need time)
export const knowledgeIndexingQueue = new Queue('knowledge_indexing', {
  connection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 5000 },
    removeOnComplete: { count: 200 },
    removeOnFail: { count: 100 },
  },
})

// ── scheduled_triggers ────────────────────────────────────────────────
// Fires agent triggers on cron schedule.
// Job data: { agentId: string, triggerId: string }
// Concurrency: 10
export const scheduledTriggerQueue = new Queue('scheduled_triggers', {
  connection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { count: 500 },
    removeOnFail: { count: 200 },
  },
})

// ── email_queue ───────────────────────────────────────────────────────
// Sends system emails (verification, password reset, notifications).
// Job data: { to: string, subject: string, html: string, text?: string }
// Concurrency: 20
export const emailQueue = new Queue('email_queue', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { count: 200 },
    removeOnFail: { count: 100 },
  },
})

// ── webhook_delivery ──────────────────────────────────────────────────
// Delivers webhook payloads to external URLs with retries.
// Job data: { url: string, method: string, headers: {}, body: {}, secret?: string }
// Concurrency: 30
export const webhookDeliveryQueue = new Queue('webhook_delivery', {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 500 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 200 },
  },
})

// ── memory_consolidate ────────────────────────────────────────────────
// Nightly: decays, deduplicates, and prunes agent memories.
// Job data: { agentId: string }
// Concurrency: 3 | Schedule: nightly at 2am UTC
export const memoryConsolidateQueue = new Queue('memory_consolidate', {
  connection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 10000 },
    removeOnComplete: { count: 50 },
    removeOnFail: { count: 50 },
  },
})

// ── proactive_agent ───────────────────────────────────────────────────
// Every 15 min: checks each ACTIVE proactive agent for pending triggers.
// Job data: { agentId: string, workspaceId: string }
// Concurrency: 10
export const proactiveAgentQueue = new Queue('proactive_agent', {
  connection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 5000 },
    removeOnComplete: { count: 200 },
    removeOnFail: { count: 100 },
  },
})

// ── cleanup_jobs ──────────────────────────────────────────────────────
// Nightly: deletes expired sessions, old logs, temp files.
// Job data: {}
// Concurrency: 1 | Schedule: nightly at 3am UTC
export const cleanupQueue = new Queue('cleanup_jobs', {
  connection,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: { count: 10 },
    removeOnFail: { count: 10 },
  },
})
