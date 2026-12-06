const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

export const PANEL_DEFINITIONS = {
  identity: { defaultSpan: 1, position: 0 },
  quickActions: { defaultSpan: 2, position: 1 },
  integrations: { defaultSpan: 1, position: 2 },
  accessRules: { defaultSpan: 2, position: 3 },
  executionFeed: { defaultSpan: 3, position: 4 },
  activeTasks: { defaultSpan: 2, position: 5 },
  learnedPatterns: { defaultSpan: 1, position: 6 },
  mcpTools: { defaultSpan: 3, position: 7 },
  recentDeals: { defaultSpan: 2, position: 8 },
  topContacts: { defaultSpan: 1, position: 9 },
  activityHeatmap: { defaultSpan: 3, position: 10 }
};

export async function assignPanelsToAgent(agentId: string) {
  const operations = Object.entries(PANEL_DEFINITIONS).map(([type, config]) => {
    return prisma.agentDashboardPanel.upsert({
      where: {
        agentId_panelType: {
          agentId,
          panelType: type
        }
      },
      update: { position: config.position }, // preserve enabled state if it already exists
      create: {
        agentId,
        panelType: type,
        position: config.position,
        colSpan: config.defaultSpan,
        rowSpan: 1,
        enabled: true
      }
    });
  });

  await prisma.$transaction(operations);
}
