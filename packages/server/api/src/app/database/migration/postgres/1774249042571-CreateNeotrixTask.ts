import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm'

export class CreateNeotrixTask1774249042571 implements MigrationInterface {
    name = 'CreateNeotrixTask1774249042571'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: 'neotrix_task',
            columns: [
                {
                    name: 'id',
                    type: 'character varying',
                    length: '21',
                    isPrimary: true,
                },
                {
                    name: 'created',
                    type: 'timestamp with time zone',
                    default: 'now()',
                },
                {
                    name: 'updated',
                    type: 'timestamp with time zone',
                    default: 'now()',
                },
                {
                    name: 'projectId',
                    type: 'character varying',
                    length: '21',
                },
                {
                    name: 'agentId',
                    type: 'character varying',
                    length: '21',
                },
                {
                    name: 'title',
                    type: 'character varying',
                },
                {
                    name: 'description',
                    type: 'character varying',
                    isNullable: true,
                },
                {
                    name: 'status',
                    type: 'character varying',
                    default: "'TODO'",
                },
                {
                    name: 'priority',
                    type: 'character varying',
                    default: "'MEDIUM'",
                },
                {
                    name: 'dueDate',
                    type: 'timestamp with time zone',
                    isNullable: true,
                },
            ],
        }), true)

        await queryRunner.createIndex('neotrix_task', new TableIndex({
            name: 'idx_neotrix_task_project_id',
            columnNames: ['projectId'],
        }))

        await queryRunner.createIndex('neotrix_task', new TableIndex({
            name: 'idx_neotrix_task_agent_id',
            columnNames: ['agentId'],
        }))

        await queryRunner.createForeignKey('neotrix_task', new TableForeignKey({
            columnNames: ['agentId'],
            referencedColumnNames: ['id'],
            referencedTableName: 'neotrix_agent',
            onDelete: 'CASCADE',
        }))
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('neotrix_task')
    }
}
