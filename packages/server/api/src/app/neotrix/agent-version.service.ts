import { getPrismaClient } from '../lib/prisma/prisma-service';
import type { FastifyBaseLogger } from 'fastify';

export const agentVersionService = (log: FastifyBaseLogger) => {
  const prisma = getPrismaClient();

  return {
    async writeVersion({
      agentId,
      patch,
      snapshotAfter,
      source,
    }: {
      agentId: string;
      patch: Record<string, unknown>;
      snapshotAfter: Record<string, unknown>;
      source: 'user' | 'ai' | 'system';
    }): Promise<void> {
      try {
        const latest = await prisma.agentVersion.findFirst({
          where: { agentId },
          orderBy: { versionNum: 'desc' },
          select: { versionNum: true },
        });

        const nextVersion = (latest?.versionNum ?? 0) + 1;

        await prisma.agentVersion.create({
          data: {
            agentId,
            versionNum: nextVersion,
            source,
            patch,
            snapshot: snapshotAfter,
          },
        });

        log.info({ agentId, version: nextVersion, source }, 'Agent version snapshot written.');
      } catch (err) {
        log.warn({ agentId, err }, 'Agent version write failed (non-fatal).');
      }
    },

    async listVersions(agentId: string) {
      const prisma = getPrismaClient();
      return prisma.agentVersion.findMany({
        where: { agentId },
        orderBy: { versionNum: 'desc' },
        take: 50,
      });
    },

    async getVersionSnapshot(agentId: string, versionNum: number) {
      const prisma = getPrismaClient();
      return prisma.agentVersion.findFirst({
        where: { agentId, versionNum },
      });
    },
  };
};
