import { Prisma } from '@prisma/client'
import { getPrismaClient, withTenant } from '../../../../src/app/lib/prisma/prisma-service'

describe('RLS Connection Pooling Safety', () => {
  it('should not leak session variables across concurrent connections', async () => {
    const prisma = getPrismaClient()

    // We simulate 50 concurrent transactions that artificially yield the event loop
    // to force maximum connection multiplexing/pooling behavior if PgBouncer or Prisma pool is used.
    const concurrency = 50

    const results = await Promise.all(
      Array.from({ length: concurrency }).map(async (_, i) => {
        const tenantId = `tenant_${i}`

        return withTenant(tenantId, async (tx) => {
          // Yield to ensure connection interleaving
          await new Promise((resolve) => setTimeout(resolve, Math.random() * 50))

          // Check what the database thinks our tenant_id is inside this transaction
          const result = await tx.$queryRaw<{ val: string }[]>`
            SELECT current_setting('app.current_tenant_id', true) as val
          `

          // Another yield to maintain the transaction open
          await new Promise((resolve) => setTimeout(resolve, Math.random() * 50))

          const result2 = await tx.$queryRaw<{ val: string }[]>`
            SELECT current_setting('app.current_tenant_id', true) as val
          `

          return {
            expected: tenantId,
            actual1: result[0]?.val,
            actual2: result2[0]?.val,
          }
        })
      })
    )

    // Verify absolutely no leaks happened
    for (const res of results) {
      expect(res.actual1).toBe(res.expected)
      expect(res.actual2).toBe(res.expected)
    }

    // Verify that outside the transaction context, the variable is empty (or unset)
    // NOTE: If Prisma reuses the connection without SET LOCAL, it might leak.
    // However, because we use SET LOCAL and $transaction wrapper, it should revert to NULL or error.
    try {
      const outsideResult = await prisma.$queryRaw<{ val: string | null }[]>`
        SELECT current_setting('app.current_tenant_id', true) as val
      `
      expect(outsideResult[0]?.val).toBeNull() // Wait, current_setting(..., true) returns NULL if missing
    } catch (err: any) {
      // If it throws "unrecognized configuration parameter", that's also acceptable
      // as it means it's strictly not set.
      expect(err.message).toMatch(/unrecognized configuration parameter/)
    }
  })
})
