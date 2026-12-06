import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface Budget {
    id: string
    name: string
    scope: string
    scopeId: string
    totalBudget: number
    usedAmount: number
    currency: string
    period: string
    startDate: Date
    endDate: Date | null
    isActive: boolean
    alertsEnabled: boolean
    monthlyTokenQuota: number
    spentTokens: number
    notifyAtPercent: number
    hardCap: boolean
    modelQuotas: Record<string, { used: number; quota: number }>
    createdAt: Date
    updatedAt: Date
}

export const BudgetEntity = new EntitySchema<Budget>({
    name: 'ai_budget',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        name: {
            type: String,
        },
        scope: {
            type: String,
        },
        scopeId: {
            type: String,
        },
        totalBudget: {
            type: 'float',
        },
        usedAmount: {
            type: 'float',
            default: 0,
        },
        currency: {
            type: String,
            default: 'USD',
        },
        period: {
            type: String,
        },
        startDate: {
            type: 'timestamp with time zone',
        },
        endDate: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        alertsEnabled: {
            type: Boolean,
            default: true,
        },
        monthlyTokenQuota: {
            type: 'int',
            default: 100000,
        },
        spentTokens: {
            type: 'int',
            default: 0,
        },
        notifyAtPercent: {
            type: 'float',
            default: 80,
        },
        hardCap: {
            type: Boolean,
            default: false,
        },
        modelQuotas: {
            type: 'jsonb',
            default: {},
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
            name: 'idx_ai_budget_scope_id',
            columns: ['scopeId'],
        },
    ],
})
