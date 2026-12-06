import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface PromptVersion {
    id: string
    promptId: string
    versionNum: number
    content: string
    changeDescription: string | null
    createdBy: string
    createdAt: Date
}

export const PromptVersionEntity = new EntitySchema<PromptVersion>({
    name: 'ai_prompt_version',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        promptId: {
            type: String,
        },
        versionNum: {
            type: 'int',
        },
        content: {
            type: 'text',
        },
        changeDescription: {
            type: String,
            nullable: true,
        },
        createdBy: {
            type: String,
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_ai_prompt_version_prompt_id',
            columns: ['promptId'],
        },
    ],
})
