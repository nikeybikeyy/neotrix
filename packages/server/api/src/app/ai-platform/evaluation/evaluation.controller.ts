import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { evaluationService } from './evaluation.service'

export const evaluationController: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.post('/ai/evaluation/benchmarks', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      name: string
      promptId: string
      promptVersion: number
      model: string
      testCases: {
        id: string
        input: string
        expectedOutput: string
        context?: Record<string, unknown>
        tags?: string[]
      }[]
      metrics: {
        id: string
        name: string
        type: string
        weight: number
        config: Record<string, unknown>
        threshold?: number
      }[]
    }
    const createdBy = request.principal?.email || 'system'
    try {
      const run = await evaluationService(request.log).createBenchmark({ ...body, createdBy })
      return reply.status(StatusCodes.CREATED).send(run)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create benchmark'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/ai/evaluation/benchmarks', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const query = request.query as { promptId?: string }
    const runs = await evaluationService(request.log).listRuns(query.promptId)
    return reply.status(StatusCodes.OK).send(runs)
  })

  fastify.get('/ai/evaluation/benchmarks/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const run = await evaluationService(request.log).getRun(id)
    if (!run) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Benchmark run not found' })
    return reply.status(StatusCodes.OK).send(run)
  })

  fastify.get('/ai/evaluation/benchmarks/:id/report', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const report = await evaluationService(request.log).getReport(id)
    if (!report) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Report not found' })
    return reply.status(StatusCodes.OK).send(report)
  })
}
