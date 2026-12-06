import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface BenchmarkRun {
    id: string
    name: string
    description: string | null
    testCaseCount: number
    passCount: number
    failCount: number
    passRate: number
    regressionCount: number
    metrics: Record<string, any>
    status: string
    startedAt: Date | null
    completedAt: Date | null
    workspaceId: string
    createdBy: string
    createdAt: Date
}

export const BenchmarkRunEntity = new EntitySchema<BenchmarkRun>({
    name: 'ai_benchmark_run',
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
        testCaseCount: {
            type: 'int',
        },
        passCount: {
            type: 'int',
        },
        failCount: {
            type: 'int',
        },
        passRate: {
            type: 'float',
        },
        regressionCount: {
            type: 'int',
        },
        metrics: {
            type: 'jsonb',
        },
        status: {
            type: String,
        },
        startedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        completedAt: {
            type: 'timestamp with time zone',
            nullable: true,
        },
        workspaceId: {
            type: String,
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
            name: 'idx_ai_benchmark_run_workspace_id',
            columns: ['workspaceId'],
        },
    ],
})
