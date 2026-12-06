import { EntitySchema } from 'typeorm'
import { NeotrixAgent } from '@neotrix/shared'
import { BaseColumnSchemaPart } from '../../database/database-common'

export interface NeotrixAgentSchema extends NeotrixAgent {
    flow: any 
}

export const NeotrixAgentEntity = new EntitySchema<NeotrixAgentSchema>({
    name: 'neotrix_agent',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        name: {
            type: String,
        },
        description: {
            type: String,
            nullable: true,
        },
        role: {
            type: String,
            nullable: true,
        },
        status: {
            type: String,
            default: 'ACTIVE',
        },
        systemPrompt: {
            type: 'text',
            nullable: true,
        },
        skills: {
            type: 'jsonb',
            default: [],
        },
        triggers: {
            type: 'jsonb',
            default: [],
        },
        compiledFlowVersionId: {
            type: String,
            nullable: true,
        },
        compiledFlowHash: {
            type: String,
            nullable: true,
        },
        model: {
            type: String,
            default: 'openai/gpt-4o-mini',
        },
        temperature: {
            type: 'float',
            default: 0.7,
        },
        avatarUrl: {
            type: String,
            nullable: true,
        },
        lastActiveAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        internalFlowId: {
            type: String,
        },
        projectId: {
            type: String,
        },
        created: {
            ...BaseColumnSchemaPart.created,
        },
        updated: {
            ...BaseColumnSchemaPart.updated,
        }
    },
    indices: [
        {
            name: 'idx_neotrix_agent_project_id',
            columns: ['projectId'],
        },
        {
            name: 'idx_neotrix_agent_internal_flow_id',
            columns: ['internalFlowId'],
            unique: true,
        },
    ],
    relations: {
        flow: {
            type: 'one-to-one',
            target: 'flow',
            joinColumn: {
                name: 'internalFlowId',
                referencedColumnName: 'id',
            },
            onDelete: 'CASCADE',
        },
    },
})
