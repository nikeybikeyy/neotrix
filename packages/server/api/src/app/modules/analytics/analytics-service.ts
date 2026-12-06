import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../lib/prisma/prisma-service'

export function analyticsService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async getAgentPerformance(agentId: string, days = 7) {
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

      const runs = await prisma.agentRun.findMany({
        where: { agentId, createdAt: { gte: since } },
        orderBy: { createdAt: 'asc' },
        select: { id: true, status: true, createdAt: true, duration: true },
      })

      const total = runs.length
      const failed = runs.filter(r => r.status === 'FAILED').length
      const completed = runs.filter(r => r.status === 'COMPLETED').length
      const durations = runs.filter(r => r.duration != null).map(r => r.duration!) as number[]
      const avgDuration = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0

      const dailyCounts: Record<string, number> = {}
      for (const r of runs) {
        const day = r.createdAt.toISOString().slice(0, 10)
        dailyCounts[day] = (dailyCounts[day] ?? 0) + 1
      }

      return {
        agentId,
        periodDays: days,
        totalRuns: total,
        failedRuns: failed,
        completedRuns: completed,
        successRate: total > 0 ? Math.round(((total - failed) / total) * 100) : 100,
        avgDurationMs: Math.round(avgDuration),
        dailyRuns: Object.entries(dailyCounts).map(([date, count]) => ({ date, count })),
      }
    },

    async getWorkspaceAnalytics(workspaceId: string, days = 30) {
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

      const [agents, totalRuns, totalTasks, recentRuns] = await Promise.all([
        prisma.aIAgent.findMany({
          where: { workspaceId, deletedAt: null },
          select: { id: true, name: true, status: true, createdAt: true },
        }),
        prisma.agentRun.count({
          where: { projectId: workspaceId, createdAt: { gte: since } },
        }),
        prisma.agentTask.count({
          where: { workspaceId: workspaceId, createdAt: { gte: since } },
        }),
        prisma.agentRun.findMany({
          where: { projectId: workspaceId, createdAt: { gte: since }, status: 'FAILED' },
          take: 100,
          select: { id: true, agentId: true, errorMessage: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        }),
      ])

      return {
        workspaceId,
        periodDays: days,
        activeAgents: agents.filter(a => a.status === 'ACTIVE').length,
        totalAgents: agents.length,
        totalRuns,
        totalTasks,
        recentErrors: recentRuns.slice(0, 10),
        agents: agents.map(a => ({
          id: a.id,
          name: a.name,
          status: a.status,
          createdAt: a.createdAt,
        })),
      }
    },
  }
}
