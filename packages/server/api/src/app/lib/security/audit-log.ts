import { FastifyRequest } from 'fastify'
import { getPrismaClient } from '../prisma/prisma-service'

export type AuditAction =
  | 'agent.create'
  | 'agent.update'
  | 'agent.delete'
  | 'agent.run.start'
  | 'agent.run.stop'
  | 'workflow.create'
  | 'workflow.update'
  | 'workflow.delete'
  | 'crm.contact.create'
  | 'crm.contact.update'
  | 'crm.contact.delete'
  | 'crm.deal.create'
  | 'crm.deal.update'
  | 'crm.deal.delete'
  | 'task.create'
  | 'task.update'
  | 'task.delete'
  | 'memory.store'
  | 'memory.delete'
  | 'agent.version.create'
  | 'workspace.settings.update'
  | 'user.invite'
  | 'user.remove'

type AuditEntry = {
  action: AuditAction
  resourceType: string
  resourceId?: string
  metadata?: Record<string, unknown>
}

export async function writeAuditLog(
  req: FastifyRequest,
  entry: AuditEntry,
): Promise<void> {
  try {
    const prisma = getPrismaClient()
    const principal = req.principal
    const workspaceId = req.projectId

    if (!workspaceId) return

    await prisma.auditLog.create({
      data: {
        workspaceId,
        userId: principal?.id ?? null,
        agentId: entry.resourceType === 'agent' ? (entry.resourceId ?? null) : null,
        action: entry.action,
        resourceType: entry.resourceType,
        resourceId: entry.resourceId ?? null,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']?.slice(0, 500) ?? null,
        metadata: entry.metadata ?? {},
      },
    })
  } catch (err) {
    req.log.warn({ err, action: entry.action }, 'Audit log write failed')
  }
}
