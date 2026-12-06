import Redis from 'ioredis'

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined
}

function createRedis(): Redis {
  const client = new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => {
      if (times > 3) return null  // Stop retrying after 3 attempts
      return Math.min(times * 200, 1000)  // Exponential backoff
    },
    lazyConnect: false,
  })

  client.on('error', (err) => {
    console.error('[Redis] Connection error:', err.message)
  })

  client.on('connect', () => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[Redis] Connected to', process.env.REDIS_URL)
    }
  })

  return client
}

export const redis =
  globalForRedis.redis ??
  createRedis()

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis
}

// Usage:
//   await redis.get(key)
//   await redis.setEx(key, ttlSeconds, value)
//   await redis.incr(key)
//   await redis.del(key)
//   await redis.ping()
