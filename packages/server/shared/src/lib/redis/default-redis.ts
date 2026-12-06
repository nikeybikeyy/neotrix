import fs from 'fs'
import { assertNotNullOrUndefined, isNil } from '@neotrix/shared'
import Redis, { RedisOptions } from 'ioredis'
import { RedisConnectionSettings } from './types'


export async function createDefaultRedisConnection(settings: RedisConnectionSettings): Promise<Redis> {
    const config: Partial<RedisOptions> = {
        maxRetriesPerRequest: null,
        connectTimeout: 30000,
        commandTimeout: 180000,
        keepAlive: 10000,
        enableOfflineQueue: true,
        lazyConnect: false,
        retryStrategy: (times: number) => Math.min(times * 200, 5000),
    }

    const url = settings.REDIS_URL
    const client = isNil(url) 
        ? createStandaloneRedisConnection(settings, config) 
        : createRedisConnectionUsingUrl(settings, config)

    // Wait for ready event with a timeout gracefully
    await new Promise<void>((resolve) => {
        let isResolved = false

        const timeoutId = setTimeout(() => {
            if (isResolved) return
            isResolved = true
            console.warn('[Redis] Connection timeout during initialization. Proceeding with offline queue.')
            resolve()
        }, 5000)

        client.once('ready', () => {
            if (isResolved) return
            isResolved = true
            clearTimeout(timeoutId)
            console.log('[Redis] Connection ready.')
            resolve()
        })

        client.once('error', (err) => {
            if (isResolved) return
            isResolved = true
            clearTimeout(timeoutId)
            console.warn(`[Redis] Connection error during initialization: ${err.message}. Proceeding with offline queue.`)
            resolve()
        })
    })

    return client
}

const lastErrorLogTimestamp: Record<string, number> = {}
const LOG_THROTTLE_MS = 30000

function throttledWarn(source: string, message: string) {
    const now = Date.now()
    if (!lastErrorLogTimestamp[source] || now - lastErrorLogTimestamp[source] > LOG_THROTTLE_MS) {
        console.warn(`[${source}] Connection error: ${message} (Throttled: next log in 30s)`)
        lastErrorLogTimestamp[source] = now
    }
}

function createRedisConnectionUsingUrl(settings: RedisConnectionSettings, config: Partial<RedisOptions>): Redis {
    const url = settings.REDIS_URL
    assertNotNullOrUndefined(url, 'URL is required')
    const client = new Redis(url, config)
    client.on('error', (err) => {
        throttledWarn('RedisURL', err.message)
    })
    return client
}

function createStandaloneRedisConnection(settings: RedisConnectionSettings, config: Partial<RedisOptions>): Redis {
    const host = settings.REDIS_HOST
    const serializedPort = settings.REDIS_PORT
    assertNotNullOrUndefined(host, 'Host is required')
    assertNotNullOrUndefined(serializedPort, 'Port is required')
    const username = settings.REDIS_USER
    const password = settings.REDIS_PASSWORD
    const port = Number.parseInt(serializedPort, 10)
    const db = settings.REDIS_DB ?? 0
    const useSsl = settings.REDIS_USE_SSL ?? false
    const sslCaFile = settings.REDIS_SSL_CA_FILE

    const client = new Redis({
        ...config,
        host,
        port,
        username,
        password,
        db,
        retryStrategy: (times) => Math.min(times * 100, 3000), // Slightly slower retry in dev
        tls: useSsl ? {
            ca: readCAFile(sslCaFile),
        } : undefined,
    })

    client.on('error', (err) => {
        throttledWarn('RedisStandalone', err.message)
    })

    return client
}


function readCAFile(file: string | undefined): string | undefined {
    if (isNil(file)) {
        return undefined
    }
    return fs.readFileSync(file, { encoding: 'utf8' })
}
