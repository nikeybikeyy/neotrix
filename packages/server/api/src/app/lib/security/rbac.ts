import { FastifyRequest, FastifyReply } from 'fastify'
import { getPrismaClient } from '../prisma/prisma-service'

export interface WorkspaceAccessCheck {
  workspaceId: string
  userId: string
  requiredRole?: 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER' | 'AGENT_ONLY'
}

export async function verifyWorkspaceAccess(check: WorkspaceAccessCheck): Promise<boolean> {
  const prisma = getPrismaClient()
  const member = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: check.workspaceId,
        userId: check.userId,
      },
    },
  })
  if (!member) return false
  if (check.requiredRole) {
    const roleHierarchy: Record<string, number> = {
      OWNER: 5,
      ADMIN: 4,
      EDITOR: 3,
      VIEWER: 2,
      AGENT_ONLY: 1,
    }
    return (roleHierarchy[member.role] ?? 0) >= (roleHierarchy[check.requiredRole] ?? 0)
  }
  return true
}

export async function verifyAgentOwnership(agentId: string, workspaceId: string): Promise<boolean> {
  const prisma = getPrismaClient()
  const agent = await prisma.aIAgent.findUnique({
    where: { id: agentId },
    select: { workspaceId: true },
  })
  return agent?.workspaceId === workspaceId
}

export async function verifyTaskOwnership(taskId: string, workspaceId: string): Promise<boolean> {
  const prisma = getPrismaClient()
  const task = await prisma.agentTask.findUnique({
    where: { id: taskId },
    select: { workspaceId: true },
  })
  return task?.workspaceId === workspaceId
}

export async function verifyContactOwnership(contactId: string, workspaceId: string): Promise<boolean> {
  const prisma = getPrismaClient()
  const contact = await prisma.crmContact.findUnique({
    where: { id: contactId },
    select: { workspaceId: true },
  })
  return contact?.workspaceId === workspaceId
}

export async function verifyDealOwnership(dealId: string, workspaceId: string): Promise<boolean> {
  const prisma = getPrismaClient()
  const deal = await prisma.crmDeal.findUnique({
    where: { id: dealId },
    select: { workspaceId: true },
  })
  return deal?.workspaceId === workspaceId
}

export async function requireWorkspaceAccess(
  request: FastifyRequest,
  reply: FastifyReply,
  requiredRole?: 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER' | 'AGENT_ONLY',
): Promise<boolean> {
  const projectId = request.projectId
  const userId = request.principal?.id
  if (!projectId || !userId) {
    reply.status(401).send({ error: 'Unauthorized' })
    return false
  }
  const hasAccess = await verifyWorkspaceAccess({
    workspaceId: projectId,
    userId,
    requiredRole,
  })
  if (!hasAccess) {
    reply.status(403).send({ error: 'Forbidden' })
    return false
  }
  return true
}
