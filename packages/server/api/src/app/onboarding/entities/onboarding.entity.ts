import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface OnboardingWizard {
    id: string
    userId: string
    workspaceId: string
    currentStep: number
    totalSteps: number
    completedSteps: Record<string, any>[]
    progress: number
    tourActive: boolean
    tourId: string | null
    tourCompletedSteps: string[]
    milestones: Record<string, any>[]
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
}

export const OnboardingWizardEntity = new EntitySchema<OnboardingWizard>({
    name: 'onboarding_wizard',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        userId: {
            type: String,
            unique: true,
        },
        workspaceId: {
            type: String,
        },
        currentStep: {
            type: 'int',
            default: 0,
        },
        totalSteps: {
            type: 'int',
            default: 6,
        },
        completedSteps: {
            type: 'jsonb',
            default: [],
        },
        progress: {
            type: 'float',
            default: 0,
        },
        tourActive: {
            type: Boolean,
            default: false,
        },
        tourId: {
            type: String,
            nullable: true,
        },
        tourCompletedSteps: {
            type: 'jsonb',
            default: [],
        },
        milestones: {
            type: 'jsonb',
            default: [],
        },
        completedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
        updatedAt: {
            type: 'timestamp with time zone',
            updateDate: true,
        },
    },
    indices: [
        {
            name: 'idx_onboarding_wizard_user_id',
            columns: ['userId'],
            unique: true,
        },
        {
            name: 'idx_onboarding_wizard_workspace_id',
            columns: ['workspaceId'],
        },
    ],
})
