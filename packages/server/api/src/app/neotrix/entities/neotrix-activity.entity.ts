import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../database/database-common'
import { NeotrixAgentEntity } from './neotrix-agent.entity'

export interface NeotrixActivity {
    id: string
    projectId: string
    agentId: string // The agent that performed the activity
    type: 'CHAT' | 'TOOL_CALL' | 'TASK_CREATE' | 'TASK_UPDATE' | 'TASK_DELETE'
    details: any // JSON metadata about the activity
    created: string
    updated: string
    agent: any
}

export const NeotrixActivityEntity = new EntitySchema<NeotrixActivity>({
    name: 'neotrix_activity',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        created: {
            ...BaseColumnSchemaPart.created,
        },
        updated: {
            ...BaseColumnSchemaPart.updated,
        },
        projectId: {
            type: String,
        },
        agentId: {
            type: String,
        },
        type: {
            type: String,
        },
        details: {
            type: 'jsonb',
            nullable: true,
        },
    },
    indices: [
        {
            name: 'idx_neotrix_activity_project_id',
            columns: ['projectId'],
        },
        {
            name: 'idx_neotrix_activity_agent_id',
            columns: ['agentId'],
        },
    ],
    relations: {
        agent: {
            type: 'many-to-one',
            target: 'neotrix_agent',
            joinColumn: {
                name: 'agentId',
                referencedColumnName: 'id',
            },
            onDelete: 'CASCADE',
        },
    },
})
