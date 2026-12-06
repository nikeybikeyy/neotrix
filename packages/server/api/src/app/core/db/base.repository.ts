import { PrismaClient } from '@prisma/client'
import { getPrismaClient } from '../../lib/prisma/prisma-service'

// We will inject Redis caching here in Phase 2.3
export abstract class BaseRepository<T> {
    protected prisma: PrismaClient
    protected cacheStore: any

    constructor() {
        this.prisma = getPrismaClient()
    }

    protected async getCacheStore() {
        if (!this.cacheStore) {
            const { distributedStore } = await import('../../database/redis-connections')
            this.cacheStore = distributedStore
        }
        return this.cacheStore
    }

    abstract findById(id: string, projectId: string): Promise<T | null>
    abstract findManyByProjectId(projectId: string, limit?: number): Promise<T[]>
    abstract create(projectId: string, data: Partial<T>): Promise<T>
    abstract update(id: string, projectId: string, data: Partial<T>): Promise<T>
    abstract delete(id: string, projectId: string): Promise<void>
}
