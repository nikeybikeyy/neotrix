import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']
      : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// IMPORTANT: This singleton pattern prevents hot-reload from
// creating hundreds of PrismaClient instances during development.
// Import this everywhere: import { prisma } from '@/lib/prisma'

import { Prisma } from '@prisma/client'

/**
 * Execute a Prisma operation safely under RLS constraints.
 * This guarantees that `set_config('app.current_tenant_id', ...)` 
 * is scoped entirely to the local transaction, ensuring 
 * no tenant leaks can occur even across aggressively reused PgBouncer connections.
 */
export async function withTenant<T>(
  tenantId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`
    return await fn(tx)
  })
}
