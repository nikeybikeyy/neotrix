import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../database/database-common'
import { NeotrixAgentEntity } from './neotrix-agent.entity'

export interface NeotrixTask {
    id: string
    projectId: string
    agentId: string // The agent that owns or is assigned to this task
    title: string
    description?: string
    status: 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELED' | 'TODO'
    priority: 'LOW' | 'MEDIUM' | 'HIGH'
    inputData?: Record<string, unknown>
    outputData?: Record<string, unknown>
    linkedRunId?: string
    dueDate?: string
    created: string
    updated: string
    agent: any
}

export const NeotrixTaskEntity = new EntitySchema<NeotrixTask>({
    name: 'neotrix_task',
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
        title: {
            type: String,
        },
        description: {
            type: String,
            nullable: true,
        },
        status: {
            type: String,
            default: 'TODO',
        },
        priority: {
            type: String,
            default: 'MEDIUM',
        },
        inputData: {
            type: 'jsonb',
            nullable: true,
        },
        outputData: {
            type: 'jsonb',
            nullable: true,
        },
        linkedRunId: {
            type: String,
            nullable: true,
        },
        dueDate: {
            type: 'timestamp with time zone',
            nullable: true,
        },
    },
    indices: [
        {
            name: 'idx_neotrix_task_project_id',
            columns: ['projectId'],
        },
        {
            name: 'idx_neotrix_task_agent_id',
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
