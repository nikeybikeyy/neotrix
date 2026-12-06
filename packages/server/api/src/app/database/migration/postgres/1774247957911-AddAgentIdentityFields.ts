import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddAgentIdentityFields1774247957911 implements MigrationInterface {
    name = 'AddAgentIdentityFields1774247957911'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "role" character varying`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "status" character varying DEFAULT 'ACTIVE'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "systemPrompt" text`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "skills" jsonb DEFAULT '[]'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "model" character varying DEFAULT 'openai/gpt-4o-mini'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "temperature" double precision DEFAULT '0.7'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "avatarUrl" character varying`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "lastActiveAt" timestamp with time zone`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "lastActiveAt"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "avatarUrl"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "temperature"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "model"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "skills"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "systemPrompt"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "status"`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" DROP COLUMN "role"`)
    }
}
