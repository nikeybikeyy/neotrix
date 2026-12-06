import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm'

export class CreateNeotrixActivitySqlite1774249325690 implements MigrationInterface {
    name = 'CreateNeotrixActivitySqlite1774249325690'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: 'neotrix_activity',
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
                    name: 'type',
                    type: 'varchar',
                },
                {
                    name: 'details',
                    type: 'text',
                    isNullable: true,
                },
            ],
        }), true)

        await queryRunner.createIndex('neotrix_activity', new TableIndex({
            name: 'idx_neotrix_activity_project_id',
            columnNames: ['projectId'],
        }))

        await queryRunner.createIndex('neotrix_activity', new TableIndex({
            name: 'idx_neotrix_activity_agent_id',
            columnNames: ['agentId'],
        }))
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('neotrix_activity')
    }
}
