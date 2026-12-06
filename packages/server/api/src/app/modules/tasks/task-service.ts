import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../lib/prisma/prisma-service'
import { ntId, WebsocketClientEvent } from '@neotrix/shared'
import { websocketService } from '../../core/websockets.service'
import type { Priority, Prisma, TaskStatus } from '@prisma/client'

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'
export type TaskUpdateStatus = 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELED' | 'TODO'

export function taskService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async create(data: {
      projectId: string
      agentId: string
      title: string
      description?: string
      priority: TaskPriority
      dueDate?: string
      inputData?: unknown
    }) {
      const task = await prisma.agentTask.create({
        data: {
          agentId: data.agentId,
          workspaceId: data.projectId,
          title: data.title,
          description: data.description,
          status: 'TODO',
          priority: data.priority as Priority,
          dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
          inputData: data.inputData ?? undefined,
          createdBy: 'system',
          createdByType: 'USER',
        },
      })
      websocketService.to(data.projectId).emit(WebsocketClientEvent.AGENT_TASK_CREATED, task)
      return task
    },

    async list(opts: { projectId: string; agentId?: string }) {
      const where: Prisma.AgentTaskWhereInput = { workspaceId: opts.projectId }
      if (opts.agentId) where.agentId = opts.agentId
      return prisma.agentTask.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      })
    },

    async update(opts: {
      projectId: string
      taskId: string
      status?: TaskUpdateStatus
      title?: string
      description?: string
      priority?: TaskPriority
      inputData?: unknown
      outputData?: unknown
      linkedRunId?: string
    }) {
      const existing = await prisma.agentTask.findFirst({
        where: { id: opts.taskId, workspaceId: opts.projectId },
      })
      if (!existing) throw new Error('Task not found')

      let finalRunId = opts.linkedRunId
      if (opts.status === 'IN_PROGRESS' && existing.status !== 'IN_PROGRESS' && existing.agentId) {
        try {
          const agent = await prisma.aIAgent.findUnique({
            where: { id: existing.agentId },
          })
          if (agent) {
            await prisma.aIAgent.update({
              where: { id: agent.id },
              data: { lastActiveAt: new Date() },
            })
            const { agentExecutionService } = await import('../execution/execution-service')
            const inputPayload: Record<string, unknown> = {
              taskTitle: opts.title || existing.title,
              taskDescription: opts.description || existing.description,
            }
            const extraInput = (opts.inputData ?? existing.inputData) as Record<string, unknown> | undefined
            if (extraInput) Object.assign(inputPayload, extraInput)
            finalRunId = await agentExecutionService(log).enqueueRun({
              agent,
              projectId: opts.projectId,
              input: inputPayload,
            })
            log.info({ finalRunId, taskId: opts.taskId }, '[TaskEngine] Enqueued autonomous execution via v2 task service')
          }
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : String(e)
          log.error({ err: msg, taskId: opts.taskId }, '[TaskEngine] Failed to enqueue execution during IN_PROGRESS transition')
        }
      }

      const data: Prisma.AgentTaskUpdateInput = {}
      if (opts.status !== undefined) data.status = opts.status as TaskStatus
      if (opts.title !== undefined) data.title = opts.title
      if (opts.description !== undefined) data.description = opts.description
      if (opts.priority !== undefined) data.priority = opts.priority as Priority
      if (opts.inputData !== undefined) data.inputData = opts.inputData
      if (opts.outputData !== undefined) data.outputData = opts.outputData
      if (finalRunId !== undefined) data.linkedRunId = finalRunId

      const updated = await prisma.agentTask.update({
        where: { id: opts.taskId },
        data,
      })

      websocketService.to(opts.projectId).emit(WebsocketClientEvent.AGENT_TASK_UPDATED, updated)
      return updated
    },

    async delete(projectId: string, taskId: string) {
      const existing = await prisma.agentTask.findFirst({
        where: { id: taskId, workspaceId: projectId },
      })
      if (!existing) throw new Error('Task not found')
      await prisma.agentTask.delete({ where: { id: taskId } })
      return { success: true }
    },
  }
}
