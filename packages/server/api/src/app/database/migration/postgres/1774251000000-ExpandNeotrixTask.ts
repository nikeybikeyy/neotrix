import { MigrationInterface, QueryRunner, TableColumn, TableIndex, TableForeignKey } from 'typeorm'

export class ExpandNeotrixTask1774251000000 implements MigrationInterface {
    name = 'ExpandNeotrixTask1774251000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumns('neotrix_task', [
            new TableColumn({
                name: 'inputData',
                type: 'jsonb',
                isNullable: true,
            }),
            new TableColumn({
                name: 'outputData',
                type: 'jsonb',
                isNullable: true,
            }),
            new TableColumn({
                name: 'linkedRunId',
                type: 'character varying',
                length: '21',
                isNullable: true,
            })
        ])

        await queryRunner.createIndex('neotrix_task', new TableIndex({
            name: 'idx_neotrix_task_linked_run',
            columnNames: ['linkedRunId'],
        }))

        await queryRunner.createForeignKey('neotrix_task', new TableForeignKey({
            columnNames: ['linkedRunId'],
            referencedColumnNames: ['id'],
            referencedTableName: 'neotrix_agent_run',
            onDelete: 'SET NULL',
        }))
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('neotrix_task', 'linkedRunId')
        await queryRunner.dropColumn('neotrix_task', 'outputData')
        await queryRunner.dropColumn('neotrix_task', 'inputData')
    }
}
