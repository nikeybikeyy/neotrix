import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../../lib/prisma/prisma-service'
import { ntId } from '@neotrix/shared'
import type { CreateAgentInput, UpdateAgentInput } from '../types/agent-types'
import type { Prisma } from '@prisma/client'

export interface AgentListOptions {
  workspaceId: string
  status?: string
}

export function agentService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async create(input: CreateAgentInput & { workspaceId: string; creatorId: string }) {
      const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + ntId().substring(0, 8)
      const agent = await prisma.aIAgent.create({
        data: {
          workspaceId: input.workspaceId,
          creatorId: input.creatorId,
          name: input.name,
          slug,
          description: input.description,
          role: input.role || '',
          status: (input.status ?? 'ACTIVE') as 'ACTIVE' | 'PAUSED' | 'DRAFT',
          instructionPrompt: input.systemPrompt || '',
          modelConfig: {
            model: input.model || 'openai/gpt-4o-mini',
            temperature: input.temperature ?? 0.7,
          },
          behaviorRules: {
            skills: input.skills || [],
          },
          avatarUrl: input.avatarUrl,
          lastActiveAt: new Date(),
          personalityConfig: {},
          contextConfig: {},
          triggers: [],
        },
      })
      log.info({ agentId: agent.id }, '[AgentService] Agent created')
      return agent
    },

    async list(opts: AgentListOptions) {
      const where: any = { workspaceId: opts.workspaceId }
      if (opts.status) where.status = opts.status
      const agents = await prisma.aIAgent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      })
      return { agents, total: agents.length }
    },

    async getById(agentId: string, workspaceId: string) {
      const agent = await prisma.aIAgent.findFirst({
        where: { id: agentId, workspaceId },
      })
      if (!agent) throw new Error('Agent not found')
      return agent
    },

    async update(agentId: string, workspaceId: string, input: UpdateAgentInput & { compiledFlowVersionId?: string; compiledFlowHash?: string }) {
      const agent = await prisma.aIAgent.findFirst({
        where: { id: agentId, workspaceId },
      })
      if (!agent) throw new Error('Agent not found')

      const data: any = {}
      if (input.name !== undefined) data.name = input.name
      if (input.description !== undefined) data.description = input.description
      if (input.role !== undefined) data.role = input.role
      if (input.status !== undefined) data.status = input.status
      if (input.systemPrompt !== undefined) data.instructionPrompt = input.systemPrompt
      if (input.avatarUrl !== undefined) data.avatarUrl = input.avatarUrl
      if (input.skills !== undefined) data.behaviorRules = { ...((agent.behaviorRules as Record<string, unknown>) || {}), skills: input.skills }
      if (input.model !== undefined || input.temperature !== undefined) {
        data.modelConfig = {
          model: input.model || ((agent.modelConfig as Record<string, unknown>)?.model as string) || 'openai/gpt-4o-mini',
          temperature: input.temperature ?? ((agent.modelConfig as Record<string, unknown>)?.temperature as number) ?? 0.7,
        }
      }
      if (input.triggers !== undefined) data.triggers = input.triggers
      if (input.compiledFlowVersionId !== undefined) data.compiledFlowVersionId = input.compiledFlowVersionId
      if (input.compiledFlowHash !== undefined) data.compiledFlowHash = input.compiledFlowHash

      return prisma.aIAgent.update({
        where: { id: agentId },
        data,
      })
    },

    async delete(agentId: string, workspaceId: string) {
      const agent = await prisma.aIAgent.findFirst({
        where: { id: agentId, workspaceId },
      })
      if (!agent) throw new Error('Agent not found')
      await prisma.aIAgent.update({
        where: { id: agentId },
        data: { deletedAt: new Date() },
      })
      return { success: true }
    },

    async getByFlowId(flowId: string, workspaceId: string) {
      return prisma.aIAgent.findFirst({
        where: { compiledFlowVersionId: flowId, workspaceId },
      })
    },
  }
}
