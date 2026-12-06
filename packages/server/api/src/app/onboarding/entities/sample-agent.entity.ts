import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface OnboardingSampleAgent {
    id: string
    name: string
    description: string
    role: string
    systemPrompt: string
    model: string
    skills: string[]
    isInstalled: boolean
    installedBy: string | null
    installedAt: Date | null
    createdAt: Date
}

export const OnboardingSampleAgentEntity = new EntitySchema<OnboardingSampleAgent>({
    name: 'onboarding_sample_agent',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        name: {
            type: String,
        },
        description: {
            type: 'text',
        },
        role: {
            type: String,
        },
        systemPrompt: {
            type: 'text',
        },
        model: {
            type: String,
        },
        skills: {
            type: 'jsonb',
            default: [],
        },
        isInstalled: {
            type: Boolean,
            default: false,
        },
        installedBy: {
            type: String,
            nullable: true,
        },
        installedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
})
