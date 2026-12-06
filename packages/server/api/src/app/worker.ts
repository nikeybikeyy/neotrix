import { AppSystemProp, WorkerSystemProp } from '@neotrix/server-shared'
import { isNil } from '@neotrix/shared'
import { FastifyInstance } from 'fastify'
import { devPiecesBuilder, flowWorker } from 'server-worker'
import { accessTokenManager } from './authentication/lib/access-token-manager'
import { healthStatusService } from './health/health.service'
import { system } from './helper/system/system'

export const setupWorker = async (app: FastifyInstance): Promise<void> => {

    const devPiecesConfig = system.get(AppSystemProp.DEV_PIECES)
    const devPieces = devPiecesConfig?.split(',') ?? []
    const shouldWatch = system.get(AppSystemProp.DEV_PIECES_WATCH) !== 'false'
    
    if (devPiecesConfig !== 'ALL' && devPieces.length > 0 && shouldWatch) {
        await devPiecesBuilder(app, app.io, devPieces)
    }
    
    app.addHook('onClose', async () => {
        await flowWorker(app.log).close()
    })

    // Phase 13 Day 5: DailyBrief scheduled worker (runs daily at 6am UTC)
    const { Cron } = await import('croner')
    const { triggerDailyBriefs } = await import('./neotrix/daily-brief.worker')
    new Cron('0 6 * * *', async () => {
        app.log.info('[DailyBriefCron] Triggering daily briefs')
        await triggerDailyBriefs(app.log)
    })
}

export async function workerPostBoot(app: FastifyInstance): Promise<void> {
    const workerToken = await generateWorkerToken()
    await flowWorker(app.log).init({ workerToken, markAsHealthy: async () => healthStatusService(app.log).markWorkerHealthy() })
}



async function generateWorkerToken(): Promise<string> {
    const workerToken = system.get(WorkerSystemProp.WORKER_TOKEN)
    if (!isNil(workerToken)) {
        return workerToken
    }
    return accessTokenManager.generateWorkerToken()
}
