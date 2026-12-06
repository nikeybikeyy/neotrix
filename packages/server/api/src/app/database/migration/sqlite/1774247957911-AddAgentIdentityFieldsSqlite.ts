import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddAgentIdentityFieldsSqlite1774247957911 implements MigrationInterface {
    name = 'AddAgentIdentityFieldsSqlite1774247957911'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "role" varchar`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "status" varchar DEFAULT 'ACTIVE'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "systemPrompt" text`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "skills" text DEFAULT '[]'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "model" varchar DEFAULT 'openai/gpt-4o-mini'`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "temperature" float DEFAULT 0.7`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "avatarUrl" varchar`)
        await queryRunner.query(`ALTER TABLE "neotrix_agent" ADD "lastActiveAt" datetime`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // SQLite doesn't easily support DROP COLUMN in older versions, but TypeORM handles it if supported.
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
