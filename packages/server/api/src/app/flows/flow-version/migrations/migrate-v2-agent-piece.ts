import { FlowVersion } from '@neotrix/shared'
import { flowMigrationUtil } from './flow-migration-util'
import { Migration } from '.'

export const migrateAgentPieceV2: Migration = {
    targetSchemaVersion: '2',
    migrate: async (flowVersion: FlowVersion): Promise<FlowVersion> => {
        const newVersion = flowMigrationUtil.pinPieceToVersion(flowVersion, '@neotrix/piece-agent', '0.2.0')
        return {
            ...newVersion,
            schemaVersion: '3',
        }
    },
} 
