import { systemUsage } from '@neotrix/server-shared'
import { GetSystemHealthChecksResponse } from '@neotrix/shared'
import { FastifyBaseLogger } from 'fastify'
import { system } from '../helper/system/system'
import { machineService } from '../workers/machine/machine-service'
import { redisConnections } from '../database/redis-connections'
import { databaseConnection } from '../database/database-connection'

let workerHealthStatus = false

export const healthStatusService = (log: FastifyBaseLogger) => ({
    markWorkerHealthy: async (): Promise<void> => {
        workerHealthStatus = true
    },
    isHealthy: (): boolean => {
        if (system.isWorker()) {
            return workerHealthStatus
        }
        return true
    },
    checkDatabase: async (): Promise<boolean> => {
        try {
            const db = databaseConnection()
            await db.query('SELECT 1')
            return true
        } catch (e) {
            log.error({ err: e }, '[Health] Database check failed')
            return false
        }
    },
    checkRedis: async (): Promise<boolean> => {
        try {
            const client = await redisConnections.useExisting()
            const result = await client.ping()
            return result === 'PONG' || result === true
        } catch (e) {
            log.error({ err: e }, '[Health] Redis check failed')
            return false
        }
    },
    getSystemHealthChecks: async (): Promise<GetSystemHealthChecksResponse> => {
        const workers = await machineService(log).list()
        const allWorkersPassedHealthcheck = workers.every(worker => worker.information.totalCpuCores > 1)
        const allWorkersHaveEnoughRam = workers.every(worker => worker.information.totalAvailableRamInBytes > gigaBytes(4))
        
        return {
            cpu: await systemUsage.getCpuCores() >= 1 && allWorkersPassedHealthcheck,
            disk: (await systemUsage.getDiskInfo()).total > gigaBytes(30),
            ram: (await systemUsage.getContainerMemoryUsage()).totalRamInBytes > gigaBytes(4) && allWorkersHaveEnoughRam,
        }
    },
})

const gigaBytes = (value: number) => value * 1024 * 1024 * 1024
