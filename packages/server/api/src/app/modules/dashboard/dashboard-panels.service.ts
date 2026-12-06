import { getPrismaClient } from '../../lib/prisma/prisma-service'

const DEFAULT_PANELS = [
  { panelType: 'quick-stats', position: 0, colSpan: 12, rowSpan: 1, enabled: true },
  { panelType: 'conversation-history', position: 1, colSpan: 6, rowSpan: 2, enabled: true },
  { panelType: 'task-board', position: 2, colSpan: 6, rowSpan: 2, enabled: true },
  { panelType: 'crm-overview', position: 3, colSpan: 6, rowSpan: 2, enabled: true },
  { panelType: 'recent-runs', position: 4, colSpan: 6, rowSpan: 2, enabled: true },
  { panelType: 'activity-feed', position: 5, colSpan: 12, rowSpan: 1, enabled: true },
]

export async function assignPanelsToAgent(agentId: string) {
  const prisma = getPrismaClient()
  const existing = await prisma.agentDashboardPanel.count({ where: { agentId } })
  if (existing > 0) return

  await prisma.agentDashboardPanel.createMany({
    data: DEFAULT_PANELS.map((p) => ({
      ...p,
      agentId,
      config: {},
    })),
  })
}
