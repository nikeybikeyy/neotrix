import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface PromptAudit {
    id: string
    promptId: string
    action: string
    versionNum: number
    previousContent: string | null
    newContent: string | null
    performedBy: string
    metadata: Record<string, any>
    createdAt: Date
}

export const PromptAuditEntity = new EntitySchema<PromptAudit>({
    name: 'ai_prompt_audit',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        promptId: {
            type: String,
        },
        action: {
            type: String,
        },
        versionNum: {
            type: 'int',
        },
        previousContent: {
            type: 'text',
            nullable: true,
        },
        newContent: {
            type: 'text',
            nullable: true,
        },
        performedBy: {
            type: String,
        },
        metadata: {
            type: 'jsonb',
            default: {},
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_ai_prompt_audit_prompt_id',
            columns: ['promptId'],
        },
    ],
})
