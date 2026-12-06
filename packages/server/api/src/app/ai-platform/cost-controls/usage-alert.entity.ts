import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface UsageAlert {
    id: string
    budgetId: string
    threshold: number
    state: string
    alertType: string
    message: string
    currentValue: number
    firedAt: Date | null
    acknowledgedAt: Date | null
    acknowledgedBy: string | null
    createdAt: Date
}

export const UsageAlertEntity = new EntitySchema<UsageAlert>({
    name: 'ai_usage_alert',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        budgetId: {
            type: String,
        },
        threshold: {
            type: 'float',
        },
        state: {
            type: String,
        },
        alertType: {
            type: String,
        },
        message: {
            type: String,
        },
        currentValue: {
            type: 'float',
        },
        firedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        acknowledgedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        acknowledgedBy: {
            type: String,
            nullable: true,
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_ai_usage_alert_budget_id',
            columns: ['budgetId'],
        },
    ],
})
