import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm'

export class CreateNeotrixTaskSqlite1774249042571 implements MigrationInterface {
    name = 'CreateNeotrixTaskSqlite1774249042571'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: 'neotrix_task',
            columns: [
                {
                    name: 'id',
                    type: 'varchar',
                    length: '21',
                    isPrimary: true,
                },
                {
                    name: 'created',
                    type: 'datetime',
                    default: 'CURRENT_TIMESTAMP',
                },
                {
                    name: 'updated',
                    type: 'datetime',
                    default: 'CURRENT_TIMESTAMP',
                },
                {
                    name: 'projectId',
                    type: 'varchar',
                    length: '21',
                },
                {
                    name: 'agentId',
                    type: 'varchar',
                    length: '21',
                },
                {
                    name: 'title',
                    type: 'varchar',
                },
                {
                    name: 'description',
                    type: 'varchar',
                    isNullable: true,
                },
                {
                    name: 'status',
                    type: 'varchar',
                    default: "'TODO'",
                },
                {
                    name: 'priority',
                    type: 'varchar',
                    default: "'MEDIUM'",
                },
                {
                    name: 'dueDate',
                    type: 'datetime',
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('neotrix_task')
    }
}
