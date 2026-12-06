import Redis from 'ioredis'

let redisMemoryServer: any = null

export async function createMemoryRedisConnection(): Promise<Redis> {
    try {
        const { RedisMemoryServer } = await import('redis-memory-server')
        const memoryServer = getOrCreateRedisMemoryServer(RedisMemoryServer)
        const host = await memoryServer.getHost()
        const port = await memoryServer.getPort()
        console.log(`[memory-redis] RedisMemoryServer started on ${host}:${port}`)
        const client = new Redis({
            maxRetriesPerRequest: null,
            host,
            port,
        })
        client.on('error', (err) => {
            console.warn(`[RedisMemory] Connection error: ${err.message}`)
        })
        return client
    }
    catch (error: any) {
        console.warn(`[memory-redis] RedisMemoryServer failed to start: ${error?.message ?? error}`)
        console.warn('[memory-redis] Attempting fallback to localhost:6379 (Docker/WSL Redis)')
        const client = new Redis({
            maxRetriesPerRequest: null,
            host: '127.0.0.1',
            port: 6379,
            connectTimeout: 5000,
            retryStrategy(times: number) {
                if (times > 3) {
                    console.error('[memory-redis] Could not connect to Redis on 127.0.0.1:6379 after 3 retries.')
                    console.error('[memory-redis] Please start Redis via Docker: docker run -d --name neotrix-redis -p 6379:6379 redis:7-alpine')
                    return null
                }
                return Math.min(times * 200, 1000)
            },
        })
        client.on('error', (err) => {
            console.warn(`[RedisMemoryFallback] Connection error: ${err.message}`)
        })
        return client
    }
}

function getOrCreateRedisMemoryServer(RedisMemoryServerClass: any): any {
    if (redisMemoryServer) {
        return redisMemoryServer
    }
    redisMemoryServer = new RedisMemoryServerClass({
        instance: {
            port: 6399,
        },
    })
    return redisMemoryServer
}
