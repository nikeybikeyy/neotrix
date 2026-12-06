export function buildRedisUrl(): string {
  const url = process.env.REDIS_URL
  if (url) return url
  const password = process.env.REDIS_PASSWORD
  const host = process.env.REDIS_HOST || 'localhost'
  const port = process.env.REDIS_PORT || '6379'
  if (password) return `redis://:${password}@${host}:${port}`
  return `redis://${host}:${port}`
}
