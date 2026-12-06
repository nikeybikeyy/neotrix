import { Worker } from '@temporalio/worker';
import { FastifyBaseLogger } from 'fastify';
import * as activities from './workflows/agent-activities';

let worker: Worker | null = null;

export async function initTemporalWorker(log: FastifyBaseLogger): Promise<Worker | null> {
    if (worker) return worker;
    
    if (process.env.NT_EXECUTION_ROLE !== 'AI_WORKER') {
        log.info(`[Worker] Skipping temporal worker on role: ${process.env.NT_EXECUTION_ROLE}`);
        return null;
    }

    try {
        worker = await Worker.create({
            workflowsPath: require.resolve('./workflows/agent-workflow'),
            activities,
            taskQueue: 'agent-execution-queue',
        });

        // Run the worker asynchronously so it doesn't block startup
        worker.run().catch((err) => {
            log.error({ err }, '[TemporalWorker] Worker crashed.');
        });

        log.info('[TemporalWorker] Temporal Worker initialized on taskQueue: agent-execution-queue');
        return worker;
    } catch (err) {
        log.warn({ err }, '[TemporalWorker] Failed to connect to Temporal server. Running without durable execution.');
        return null;
    }
}

export async function closeTemporalWorker() {
    if (worker) {
        worker.shutdown();
        worker = null;
    }
}
