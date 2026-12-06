import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface AgentExecution {
    id: string
    agentId: string
    agentName: string
    workspaceId: string
    status: string
    latencyMs: number
    tokensUsed: number
    promptTokens: number
    completionTokens: number
    costUsd: number
    model: string
    error: string | null
    taskType: string
    startTime: Date
    endTime: Date
    createdAt: Date
}

export const AgentExecutionEntity = new EntitySchema<AgentExecution>({
    name: 'ai_agent_execution',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        agentId: {
            type: String,
        },
        agentName: {
            type: String,
        },
        workspaceId: {
            type: String,
        },
        status: {
            type: String,
        },
        latencyMs: {
            type: 'int',
        },
        tokensUsed: {
            type: 'int',
        },
        promptTokens: {
            type: 'int',
            default: 0,
        },
        completionTokens: {
            type: 'int',
            default: 0,
        },
        costUsd: {
            type: 'float',
            default: 0,
        },
        model: {
            type: String,
        },
        error: {
            type: 'text',
            nullable: true,
        },
        taskType: {
            type: String,
        },
        startTime: {
            type: 'timestamp with time zone',
        },
        endTime: {
            type: 'timestamp with time zone',
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_ai_agent_execution_agent_id',
            columns: ['agentId'],
        },
        {
            name: 'idx_ai_agent_execution_workspace_id',
            columns: ['workspaceId'],
        },
    ],
})
