import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../lib/prisma/prisma-service'

export function dashboardService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async getStats(workspaceId: string) {
      const today = new Date()
      today.setUTCHours(0, 0, 0, 0)

      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

      const [activeAgents, totalAgents, totalRuns, failedRuns, recentRuns] = await Promise.all([
        prisma.aIAgent.count({ where: { workspaceId, status: 'ACTIVE', deletedAt: null } }),
        prisma.aIAgent.count({ where: { workspaceId, deletedAt: null } }),
        prisma.agentRun.count({ where: { agent: { workspaceId } } }),
        prisma.agentRun.count({ where: { agent: { workspaceId }, status: 'FAILED' } }),
        prisma.agentRun.findMany({
          where: { agent: { workspaceId } },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
      ])

      const successRate = totalRuns > 0 ? Math.round(((totalRuns - failedRuns) / totalRuns) * 100) : 100

      const avgResponseTime = recentRuns.length > 0
        ? recentRuns.reduce((acc, run) => {
            const duration = run.completedAt && run.startedAt
              ? run.completedAt.getTime() - run.startedAt.getTime()
              : 0
            return acc + duration
          }, 0) / recentRuns.length
        : 0

      return {
        activeAgents,
        totalAgents,
        tasksToday: 0,
        tasksTotal: 0,
        messagesToday: 0,
        workflowsToday: 0,
        integrationsConnected: 0,
        totalRuns,
        failedRuns,
        successRate,
        avgResponseTime,
      }
    },

    async getPanels(agentId: string) {
      return prisma.agentDashboardPanel.findMany({
        where: { agentId },
        orderBy: { position: 'asc' },
      })
    },

    async upsertPanels(agentId: string, panels: Array<{
      panelType: string
      position: number
      colSpan: number
      rowSpan: number
      enabled: boolean
      config?: any
    }>) {
      const operations = panels.map((p) =>
        prisma.agentDashboardPanel.upsert({
          where: { agentId_panelType: { agentId, panelType: p.panelType } },
          update: {
            position: p.position,
            colSpan: p.colSpan,
            rowSpan: p.rowSpan,
            enabled: p.enabled,
            config: p.config || {},
          },
          create: {
            agentId,
            panelType: p.panelType,
            position: p.position,
            colSpan: p.colSpan,
            rowSpan: p.rowSpan,
            enabled: p.enabled,
            config: p.config || {},
          },
        })
      )
      await prisma.$transaction(operations)
      return { success: true }
    },

    async getAgentDashboardData(agentId: string) {
      const [contacts, deals, activities, dailyBriefs] = await Promise.all([
        prisma.crmContact.findMany({ where: { agentId }, orderBy: { createdAt: 'desc' }, take: 20 }),
        prisma.crmDeal.findMany({ where: { agentId }, orderBy: { createdAt: 'desc' }, take: 10 }),
        prisma.crmActivity.findMany({ where: { agentId }, orderBy: { createdAt: 'desc' }, take: 10 }),
        prisma.dailyBrief.findMany({ where: { agentId }, orderBy: { date: 'desc' }, take: 7 }),
      ])
      return { contacts, deals, activities, activeTasks: [], dailyBriefs }
    },

    async updateTheme(agentId: string, theme: string) {
      const agent = await prisma.aIAgent.findUnique({ where: { id: agentId } })
      if (!agent) throw new Error('Agent not found')
      const currentConfig = (agent.personalityConfig as Record<string, any>) || {}
      await prisma.aIAgent.update({
        where: { id: agentId },
        data: { personalityConfig: { ...currentConfig, theme } },
      })
      return { success: true }
    },
  }
}
