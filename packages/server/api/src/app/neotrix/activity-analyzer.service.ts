import type { FastifyBaseLogger } from 'fastify';
import { websocketService } from '../core/websockets.service';
import { getPrismaClient } from '../lib/prisma/prisma-service';

export async function analyzeAndLogActivity(
  agentId: string,
  eventName: string,
  meta: any,
  log?: FastifyBaseLogger,
) {
  const prisma = getPrismaClient();
  const agent = await prisma.aIAgent.findUnique({
    where: { id: agentId },
    select: { workspaceId: true }
  });

  if (!agent) {
    log.warn({ agentId }, '[ActivityAnalyzer] Agent not found');
    return;
  }

  const activity = await prisma.agentActivityLog.create({
    data: {
      agentId,
      workspaceId: agent.workspaceId,
      actionType: eventName,
      description: `Executed ${eventName}`,
      result: meta,
      success: true
    }
  });

  websocketService.to(agent.workspaceId).emit('ACTIVITY_EVENT', activity);
}
