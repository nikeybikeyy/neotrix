import { Flow, Project, Table, TableWebhook } from '@neotrix/shared'
import { EntitySchema } from 'typeorm'
import { ntIdSchema, BaseColumnSchemaPart } from '../../database/database-common'

type TableWebhookSchema = TableWebhook & {
    project: Project
    table: Table
    flow: Flow
}

export const TableWebhookEntity = new EntitySchema<TableWebhookSchema>({
    name: 'table_webhook',
    columns: {
        ...BaseColumnSchemaPart,
        projectId: {
            ...ntIdSchema,
            nullable: false,
        },
        tableId: {
            ...ntIdSchema,
            nullable: false,
        },
        events: {
            type: String,
            array: true,
        },
        flowId: {
            ...ntIdSchema,
            nullable: false,
        },
    },
    relations: {
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_table_webhook_project_id',
            },
        },
        table: {
            type: 'many-to-one',
            target: 'table',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'tableId',
                foreignKeyConstraintName: 'fk_table_webhook_table_id',
            },
        },
        flow: {
            type: 'many-to-one',
            target: 'flow',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'flowId',
                foreignKeyConstraintName: 'fk_table_webhook_flow_id',
            },
        },
    },
})
