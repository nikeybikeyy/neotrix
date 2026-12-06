import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface CostForecast {
    id: string
    budgetId: string
    dailyAverage: number
    projectedMonthly: number
    projectedAnnual: number
    estimatedOverage: number | null
    confidence: number
    generatedAt: Date
}

export const CostForecastEntity = new EntitySchema<CostForecast>({
    name: 'ai_cost_forecast',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        budgetId: {
            type: String,
        },
        dailyAverage: {
            type: 'float',
        },
        projectedMonthly: {
            type: 'float',
        },
        projectedAnnual: {
            type: 'float',
        },
        estimatedOverage: {
            type: 'float',
            nullable: true,
        },
        confidence: {
            type: 'float',
        },
        generatedAt: {
            type: 'timestamp with time zone',
        },
    },
    indices: [
        {
            name: 'idx_ai_cost_forecast_budget_id',
            columns: ['budgetId'],
        },
    ],
})
