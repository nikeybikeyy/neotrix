import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm'

export class CreateNeotrixActivity1774249325690 implements MigrationInterface {
    name = 'CreateNeotrixActivity1774249325690'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: 'neotrix_activity',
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
                    name: 'type',
                    type: 'character varying',
                },
                {
                    name: 'details',
                    type: 'jsonb',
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

        await queryRunner.createForeignKey('neotrix_activity', new TableForeignKey({
            columnNames: ['agentId'],
            referencedColumnNames: ['id'],
            referencedTableName: 'neotrix_agent',
            onDelete: 'CASCADE',
        }))
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('neotrix_activity')
    }
}
