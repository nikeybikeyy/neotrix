import { AIAgent } from '@prisma/client'
import { BaseRepository } from '../../core/db/base.repository'
import { NeoTrixError, ErrorCode } from '@neotrix/shared'

const CACHE_TTL_SECONDS = 300; // 5 minutes

export class AgentRepository extends BaseRepository<AIAgent> {
    private getCacheKey(id: string, projectId: string): string {
        return `agent:${projectId}:${id}`;
    }

    private getListCacheKey(projectId: string): string {
        return `agents:${projectId}:list`;
    }

    async findById(id: string, projectId: string): Promise<AIAgent | null> {
        const store = await this.getCacheStore();
        const cacheKey = this.getCacheKey(id, projectId);
        const cached = await store.get(cacheKey);
        if (cached) {
            return typeof cached === 'string' ? JSON.parse(cached) : cached;
        }

        const agent = await this.prisma.aIAgent.findUnique({
            where: { id, projectId }
        })

        if (agent) {
            await store.put(cacheKey, JSON.stringify(agent), CACHE_TTL_SECONDS);
        }
        return agent;
    }

    async findManyByProjectId(projectId: string, limit: number = 50): Promise<AIAgent[]> {
        const store = await this.getCacheStore();
        const cacheKey = this.getListCacheKey(projectId);
        const cached = await store.get(cacheKey);
        if (cached) {
            return typeof cached === 'string' ? JSON.parse(cached) : cached;
        }

        const agents = await this.prisma.aIAgent.findMany({
            where: { projectId },
            take: limit,
            orderBy: { updated: 'desc' }
        })

        await store.put(cacheKey, JSON.stringify(agents), CACHE_TTL_SECONDS);
        return agents;
    }

    async create(projectId: string, data: Partial<AIAgent>): Promise<AIAgent> {
        const agent = await this.prisma.aIAgent.create({
            data: {
                ...data,
                projectId,
            } as any
        })

        const store = await this.getCacheStore();
        await store.delete(this.getListCacheKey(projectId));
        return agent;
    }

    async update(id: string, projectId: string, data: Partial<AIAgent>): Promise<AIAgent> {
        const existing = await this.prisma.aIAgent.findUnique({ where: { id, projectId } });
        if (!existing) {
            throw new NeoTrixError({ code: ErrorCode.ENTITY_NOT_FOUND, params: { message: 'Agent not found' } })
        }
        const updated = await this.prisma.aIAgent.update({
            where: { id },
            data
        })

        const store = await this.getCacheStore();
        await store.delete(this.getCacheKey(id, projectId));
        await store.delete(this.getListCacheKey(projectId));
        return updated;
    }

    async delete(id: string, projectId: string): Promise<void> {
        const existing = await this.prisma.aIAgent.findUnique({ where: { id, projectId } });
        if (!existing) {
            throw new NeoTrixError({ code: ErrorCode.ENTITY_NOT_FOUND, params: { message: 'Agent not found' } })
        }
        await this.prisma.aIAgent.delete({
            where: { id }
        })

        const store = await this.getCacheStore();
        await store.delete(this.getCacheKey(id, projectId));
        await store.delete(this.getListCacheKey(projectId));
    }
}
