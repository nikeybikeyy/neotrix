import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../lib/prisma/prisma-service'

export function crmService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async listContacts(agentId: string, workspaceId: string) {
      return prisma.crmContact.findMany({
        where: { agentId, workspaceId },
        orderBy: { createdAt: 'desc' },
      })
    },

    async createContact(data: {
      agentId: string
      workspaceId: string
      name: string
      email?: string
      phone?: string
      company?: string
      status?: string
      notes?: string
    }) {
      return prisma.crmContact.create({ data })
    },

    async listDeals(agentId: string, workspaceId: string) {
      return prisma.crmDeal.findMany({
        where: { agentId, workspaceId },
        orderBy: { createdAt: 'desc' },
      })
    },

    async createDeal(data: {
      agentId: string
      workspaceId: string
      title: string
      value: number
      currency?: string
      stage?: string
      probability?: number
      notes?: string
    }) {
      return prisma.crmDeal.create({ data: { ...data, value: data.value } })
    },

    async listActivities(agentId: string, workspaceId: string, limit = 20) {
      return prisma.crmActivity.findMany({
        where: { agentId, workspaceId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      })
    },

    async createActivity(data: {
      agentId: string
      workspaceId: string
      type: string
      subject: string
      description?: string
      contactId?: string
      dealId?: string
    }) {
      return prisma.crmActivity.create({
        data: {
          agentId: data.agentId,
          workspaceId: data.workspaceId,
          type: data.type,
          subject: data.subject,
          description: data.description,
          contactId: data.contactId,
          dealId: data.dealId,
        },
      })
    },

    async updateContact(contactId: string, data: {
      name?: string
      email?: string
      phone?: string
      company?: string
      status?: string
      notes?: string
    }) {
      return prisma.crmContact.update({ where: { id: contactId }, data })
    },

    async deleteContact(contactId: string) {
      await prisma.crmContact.delete({ where: { id: contactId } })
      return { success: true }
    },

    async updateDeal(dealId: string, data: {
      title?: string
      value?: number
      currency?: string
      stage?: string
      probability?: number
      notes?: string
    }) {
      return prisma.crmDeal.update({ where: { id: dealId }, data })
    },

    async deleteDeal(dealId: string) {
      await prisma.crmDeal.delete({ where: { id: dealId } })
      return { success: true }
    },
  }
}
