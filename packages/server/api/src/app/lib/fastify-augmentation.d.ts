import type { Principal } from '@neotrix/shared'

declare module 'fastify' {
  interface FastifyRequest {
    principal: Principal
    projectId: string
    traceId: string
    startTime: bigint
  }
}
