import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface PromptRegistry {
    id: string
    name: string
    description: string | null
    content: string
    version: number
    isActive: boolean
    tags: string[]
    metadata: Record<string, any>
    workspaceId: string
    createdBy: string
    deletedAt: Date | null
}

export const PromptRegistryEntity = new EntitySchema<PromptRegistry>({
    name: 'ai_prompt',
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
        content: {
            type: 'text',
        },
        version: {
            type: 'int',
            default: 1,
        },
        isActive: {
            type: Boolean,
            default: false,
        },
        tags: {
            type: 'jsonb',
            default: [],
        },
        metadata: {
            type: 'jsonb',
            default: {},
        },
        workspaceId: {
            type: String,
        },
        createdBy: {
            type: String,
        },
        deletedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
    },
})
