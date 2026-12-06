import 'dotenv/config'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const Module = require('module')
const path = require('path')
const distBase = path.join(process.cwd(), 'packages')
const ntAliases: Record<string, string> = {
    '@neotrix/pieces-framework': path.join(distBase, 'pieces/community/framework/src/index.js'),
    '@neotrix/pieces-common': path.join(distBase, 'pieces/community/common/src/index.js'),
    '@neotrix/shared': path.join(distBase, 'shared/src/index.js'),
    '@neotrix/ee-shared': path.join(distBase, 'ee/shared/src/index.js'),
}

const originalResolveFilename = Module._resolveFilename
Module._resolveFilename = function (request: string, parent: any, isMain: boolean, options: any) {
    if (request.startsWith('@neotrix/')) {
        const alias = ntAliases[request]
        if (alias) {
            process.stdout.write(`[Module._resolveFilename] Mapping ${request} -> ${alias}\n`)
            return alias
        }
    }
    return originalResolveFilename.apply(this, arguments)
}
import './instrumentation'


import dayjs from 'dayjs'
import { FastifyInstance } from 'fastify'
import { appPostBoot } from './app/app'
import { initializeDatabase } from './app/database'
import { distributedLock } from './app/database/redis-connections'
import { AppSystemProp } from '@neotrix/server-shared'
import { system } from './app/helper/system/system'
import { setupServer } from './app/server'
import { workerPostBoot } from './app/worker'
import { agentExecutionQueue } from './app/neotrix/agent-execution-queue'

const start = async (app: FastifyInstance): Promise<void> => {
    try {
        await app.listen({
            host: '0.0.0.0',
            port: 3000,
        })
        if (system.isWorker()) {
            await workerPostBoot(app)
        }
        if (process.env.NT_EXECUTION_ROLE === 'AI_WORKER') {
            system.globalLogger().info('[Main] Initializing AI Worker...')
            agentExecutionQueue(app.log).initWorker()
        }
        if (system.isApp()) {
            await appPostBoot(app)
        }
    }
    catch (err) {
        system.globalLogger().error(err, 'FATAL STARTUP ERROR:')
        process.exit(1)
    }
}

// This might be needed as it can be called twice
let shuttingDown = false


const stop = async (app: FastifyInstance): Promise<void> => {
    if (shuttingDown) return
    shuttingDown = true

    try {
        await app.close()
        process.exit(0)
    }
    catch (err) {
        app.log.error('Error stopping server')
        app.log.error(err)
        process.exit(1)
    }
}

function setupTimeZone(): void {
    // It's important to set the time zone to UTC when working with dates in PostgreSQL.
    // If the time zone is not set to UTC, there can be problems when storing dates in UTC but not considering the UTC offset when converting them back to local time. This can lead to incorrect fields being displayed for the created
    // https://stackoverflow.com/questions/68240368/typeorm-find-methods-returns-wrong-timestamp-time
    process.env.TZ = 'UTC'
}


const main = async (): Promise<void> => {
    setupTimeZone()

    const skipDbLock = process.env.NT_SKIP_DB_LOCK === 'true'

    if (skipDbLock) {
        system.globalLogger().info('[Main] Skipping distributed lock (NT_SKIP_DB_LOCK=true)')
        await initializeDatabase({ runMigrations: true })
    }
    else {
        try {
            await distributedLock(system.globalLogger()).runExclusive({
                key: 'database-migration-lock',
                timeoutInSeconds: dayjs.duration(10, 'minutes').asSeconds(),
                fn: async () => initializeDatabase({ runMigrations: true }),
            })
        }
        catch (e) {
            system.globalLogger().error(e, '[Main] Distributed lock failed, proceeding without lock')
            await initializeDatabase({ runMigrations: true })
        }
    }
    const app = await setupServer()

    process.on('SIGINT', async () => {
        await stop(app).catch((e) => system.globalLogger().error(e, '[Main#stop]'))
    })

    process.on('SIGTERM', async () => {
        await stop(app).catch((e) => system.globalLogger().error(e, '[Main#stop]'))
    })

    await start(app)
}

main().catch((e) => {
    system.globalLogger().error(e, '[Main#main]')
})


