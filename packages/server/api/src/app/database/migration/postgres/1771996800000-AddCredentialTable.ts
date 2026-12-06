import { MigrationInterface, QueryRunner } from 'typeorm'

export class AddCredentialTable1771996800000 implements MigrationInterface {
    name = 'AddCredentialTable1771996800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "credential" (
                "id" character varying(21) NOT NULL,
                "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "projectId" character varying(21) NOT NULL,
                "provider" character varying NOT NULL,
                "encryptedValue" jsonb NOT NULL,
                CONSTRAINT "pk_credential" PRIMARY KEY ("id"),
                CONSTRAINT "uq_credential_project_provider" UNIQUE ("projectId", "provider"),
                CONSTRAINT "fk_credential_project_id" FOREIGN KEY ("projectId")
                    REFERENCES "project"("id") ON DELETE CASCADE
            )
        `)

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_credential_project_id_provider"
            ON "credential" ("projectId", "provider")
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_credential_project_id_provider"`)
        await queryRunner.query(`DROP TABLE IF EXISTS "credential"`)
    }
}
