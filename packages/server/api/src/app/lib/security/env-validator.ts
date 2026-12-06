import { FastifyBaseLogger } from 'fastify'

export interface EnvConfig {
  NT_ENGINE_EXECUTABLE_PATH: string
  NT_ENCRYPTION_KEY: string
  NT_JWT_SECRET: string
  NT_FRONTEND_URL: string
  NT_POSTGRES_DATABASE: string
  NT_POSTGRES_HOST: string
  NT_POSTGRES_PORT: number
  NT_POSTGRES_USERNAME: string
  NT_POSTGRES_PASSWORD: string
  DATABASE_URL: string
  NT_REDIS_URL: string
  NT_EXECUTION_MODE: 'SANDBOXED' | 'UNSANDBOXED'
  NT_EDITION: 'ce' | 'ee' | 'cloud'
  JWT_PRIVATE_KEY: string
  JWT_PUBLIC_KEY: string
  CREDENTIAL_ENCRYPTION_KEY: string
  NT_OPENROUTER_API_KEY?: string
  NT_GOOGLE_CLIENT_ID?: string
  NT_GOOGLE_CLIENT_SECRET?: string
  NT_STRIPE_SECRET_KEY?: string
  NT_STRIPE_WEBHOOK_SECRET?: string
}

const REQUIRED_KEYS: (keyof EnvConfig)[] = [
  'NT_ENCRYPTION_KEY',
  'NT_JWT_SECRET',
  'NT_FRONTEND_URL',
  'DATABASE_URL',
  'NT_REDIS_URL',
  'JWT_PRIVATE_KEY',
  'JWT_PUBLIC_KEY',
  'CREDENTIAL_ENCRYPTION_KEY',
]

const SENSITIVE_KEYS: (keyof EnvConfig)[] = [
  'NT_POSTGRES_PASSWORD',
  'JWT_PRIVATE_KEY',
  'CREDENTIAL_ENCRYPTION_KEY',
  'NT_OPENROUTER_API_KEY',
  'NT_GOOGLE_CLIENT_SECRET',
  'NT_STRIPE_SECRET_KEY',
  'NT_STRIPE_WEBHOOK_SECRET',
]

export function validateEnvironment(log: FastifyBaseLogger): EnvConfig {
  const missing: string[] = []
  for (const key of REQUIRED_KEYS) {
    if (!process.env[key]) {
      missing.push(key)
    }
  }

  if (missing.length > 0) {
    const msg = `[EnvValidator] CRITICAL: Missing required environment variables: ${missing.join(', ')}`
    log.error(msg)
    throw new Error(msg)
  }

  if (process.env.NT_EXECUTION_MODE === 'UNSANDBOXED') {
    log.warn('[EnvValidator] WARNING: NT_EXECUTION_MODE=UNSANDBOXED — engine runs arbitrary code without isolation')
  }

  const status: Record<string, 'PRESENT' | 'MISSING'> = {}
  for (const key of REQUIRED_KEYS) {
    status[key] = process.env[key] ? 'PRESENT' : 'MISSING'
  }

  log.info({
    event: 'env_validation',
    status,
    executionMode: process.env.NT_EXECUTION_MODE || 'SANDBOXED',
    edition: process.env.NT_EDITION || 'ce',
  }, '[EnvValidator] Environment validated')

  const frontendUrl = process.env.NT_FRONTEND_URL || 'http://localhost:4200'
  const allowedOrigins = frontendUrl.split(',').map(s => s.trim())

  return {
    NT_ENGINE_EXECUTABLE_PATH: process.env.NT_ENGINE_EXECUTABLE_PATH || 'dist/packages/engine/main.js',
    NT_ENCRYPTION_KEY: process.env.NT_ENCRYPTION_KEY || '',
    NT_JWT_SECRET: process.env.NT_JWT_SECRET || '',
    NT_FRONTEND_URL: frontendUrl,
    NT_POSTGRES_DATABASE: process.env.NT_POSTGRES_DATABASE || 'neotrixs',
    NT_POSTGRES_HOST: process.env.NT_POSTGRES_HOST || 'localhost',
    NT_POSTGRES_PORT: parseInt(process.env.NT_POSTGRES_PORT || '5432', 10),
    NT_POSTGRES_USERNAME: process.env.NT_POSTGRES_USERNAME || '',
    NT_POSTGRES_PASSWORD: process.env.NT_POSTGRES_PASSWORD || '',
    DATABASE_URL: process.env.DATABASE_URL || '',
    NT_REDIS_URL: process.env.NT_REDIS_URL || 'redis://localhost:6379',
    NT_EXECUTION_MODE: (process.env.NT_EXECUTION_MODE as 'SANDBOXED' | 'UNSANDBOXED') || 'SANDBOXED',
    NT_EDITION: (process.env.NT_EDITION as 'ce' | 'ee' | 'cloud') || 'ce',
    JWT_PRIVATE_KEY: process.env.JWT_PRIVATE_KEY || '',
    JWT_PUBLIC_KEY: process.env.JWT_PUBLIC_KEY || '',
    CREDENTIAL_ENCRYPTION_KEY: process.env.CREDENTIAL_ENCRYPTION_KEY || '',
    NT_OPENROUTER_API_KEY: process.env.NT_OPENROUTER_API_KEY,
    NT_GOOGLE_CLIENT_ID: process.env.NT_GOOGLE_CLIENT_ID,
    NT_GOOGLE_CLIENT_SECRET: process.env.NT_GOOGLE_CLIENT_SECRET,
    NT_STRIPE_SECRET_KEY: process.env.NT_STRIPE_SECRET_KEY,
    NT_STRIPE_WEBHOOK_SECRET: process.env.NT_STRIPE_WEBHOOK_SECRET,
  }
}

export class SecretsManager {
  static get(key: string): string {
    const value = process.env[key]
    if (!value) {
      throw new Error(`[SecretsManager] Required secret missing: ${key}`)
    }
    return value
  }

  static getOptional(key: string, defaultValue = ''): string {
    return process.env[key] || defaultValue
  }

  static logStatus(log: FastifyBaseLogger, keys: string[]) {
    const status: Record<string, 'PRESENT' | 'MISSING'> = {}
    for (const key of keys) {
      status[key] = process.env[key] ? 'PRESENT' : 'MISSING'
    }
    log.info({ secretsStatus: status }, '[SecretsManager] Environment secrets loaded')
  }
}
