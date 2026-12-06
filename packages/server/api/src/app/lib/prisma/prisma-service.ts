import { PrismaClient, Prisma } from '@prisma/client'
import { readReplicas } from '@prisma/extension-read-replicas'
import { FastifyInstance } from 'fastify'

let _prisma: any = null

export function getPrismaClient() {
  if (!_prisma) {
    const baseClient = new PrismaClient({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'event', level: 'error' },
        { emit: 'event', level: 'info' },
        { emit: 'event', level: 'warn' },
      ],
    })

    const readUrl = process.env.DATABASE_READ_URL || process.env.DATABASE_URL
    _prisma = baseClient.$extends(
        readReplicas({
            url: readUrl as string,
        })
    )
  }
  return _prisma
}

export function createPrismaPlugin(): (app: FastifyInstance) => Promise<void> {
  return async (app: FastifyInstance) => {
    const prisma = getPrismaClient()
    app.decorate('prisma', prisma)
    app.addHook('onClose', async () => {
      await prisma.$disconnect()
    })
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient
  }
}

/**
 * Execute a Prisma operation safely under RLS constraints for the API.
 * This guarantees that `set_config('app.current_tenant_id', ...)` 
 * is scoped entirely to the local transaction, ensuring 
 * no tenant leaks can occur even across aggressively reused PgBouncer connections.
 */
export async function withTenant<T>(
  tenantId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  const prisma = getPrismaClient()
  return await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`
    return await fn(tx)
  })
}
