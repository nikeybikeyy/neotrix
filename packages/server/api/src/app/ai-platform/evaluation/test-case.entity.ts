import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface TestCase {
    id: string
    benchmarkId: string
    input: string
    expectedOutput: string
    actualOutput: string | null
    score: number | null
    passed: boolean | null
    error: string | null
    latencyMs: number | null
    createdAt: Date
}

export const TestCaseEntity = new EntitySchema<TestCase>({
    name: 'ai_test_case',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        benchmarkId: {
            type: String,
        },
        input: {
            type: 'text',
        },
        expectedOutput: {
            type: 'text',
        },
        actualOutput: {
            type: 'text',
            nullable: true,
        },
        score: {
            type: 'float',
            nullable: true,
        },
        passed: {
            type: Boolean,
            nullable: true,
        },
        error: {
            type: 'text',
            nullable: true,
        },
        latencyMs: {
            type: 'int',
            nullable: true,
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_ai_test_case_benchmark_id',
            columns: ['benchmarkId'],
        },
    ],
})
