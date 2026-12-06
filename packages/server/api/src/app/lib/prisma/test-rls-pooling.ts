import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: ['query', 'error', 'info', 'warn'],
})

/**
 * Execute a Prisma operation safely under RLS constraints for the API.
 */
async function withTenant<T>(
  tenantId: string,
  fn: (tx: any) => Promise<T>
): Promise<T> {
  return await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SELECT set_config('app.current_tenant_id', '${tenantId}', true)`)
    return await fn(tx)
  })
}

async function testConnectionPoolingIsolation() {
  console.log('--- Starting RLS Connection Pooling Isolation Test ---')
  try {
    // We simulate concurrent requests trying to fetch data from different tenants.
    // The goal is to prove that the 'set_config' does not leak across connections in the pool.
    
    const tenantA = 'workspace_A'
    const tenantB = 'workspace_B'

    const results = await Promise.all([
      withTenant(tenantA, async (tx) => {
        // Query current config explicitly from Postgres
        const res: any = await tx.$queryRawUnsafe(`SELECT current_setting('app.current_tenant_id', true) as tenant`)
        return { expected: tenantA, actual: res[0]?.tenant }
      }),
      withTenant(tenantB, async (tx) => {
        const res: any = await tx.$queryRawUnsafe(`SELECT current_setting('app.current_tenant_id', true) as tenant`)
        return { expected: tenantB, actual: res[0]?.tenant }
      }),
      withTenant(tenantA, async (tx) => {
        const res: any = await tx.$queryRawUnsafe(`SELECT current_setting('app.current_tenant_id', true) as tenant`)
        return { expected: tenantA, actual: res[0]?.tenant }
      })
    ])

    console.log('Isolation Test Results:')
    results.forEach((r, i) => {
      console.log(`[Request ${i + 1}] Expected: ${r.expected} | Actual from DB: ${r.actual}`)
      if (r.expected !== r.actual) {
        throw new Error(`LEAK DETECTED! Expected ${r.expected} but got ${r.actual}`)
      }
    })

    console.log('SUCCESS: Tenant context remains strictly isolated within transaction scopes.')

  } catch (err: any) {
    console.error('Test Failed:', err.message)
  } finally {
    await prisma.$disconnect()
  }
}

testConnectionPoolingIsolation()
