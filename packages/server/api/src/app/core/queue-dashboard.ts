import { FastifyPluginAsync } from 'fastify'
import { createBullBoard } from '@bull-board/api'
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter'
import { FastifyAdapter } from '@bull-board/fastify'
import { Queue } from 'bullmq'
import { buildRedisUrl } from '../../database/redis-url'
import IORedis from 'ioredis'

export const queueDashboardPlugin: FastifyPluginAsync = async (app) => {
    const redis = new IORedis(buildRedisUrl(), { maxRetriesPerRequest: null })
    const execQueue = new Queue('neotrix-agent-execution-queue', { connection: redis })
    
    const serverAdapter = new FastifyAdapter()
    serverAdapter.setBasePath('/admin/queues')
    
    createBullBoard({
        queues: [new BullMQAdapter(execQueue)],
        serverAdapter,
    })
    
    await app.register(serverAdapter.registerPlugin(), { prefix: '/admin/queues', basePath: '/admin/queues' })
}
