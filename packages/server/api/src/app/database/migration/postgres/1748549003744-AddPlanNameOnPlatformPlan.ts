import { NtEdition } from '@neotrix/shared'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { isNotOneOfTheseEditions } from '../../database-common'

export class AddPlanNameOnPlatformPlan1748549003744 implements MigrationInterface {
    name = 'AddPlanNameOnPlatformPlan1748549003744'

    public async up(queryRunner: QueryRunner): Promise<void> {
        if (isNotOneOfTheseEditions([NtEdition.CLOUD, NtEdition.ENTERPRISE])) {
            return
        }
        await queryRunner.query(`
            ALTER TABLE "platform_plan"
            ADD "plan" character varying
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        if (isNotOneOfTheseEditions([NtEdition.CLOUD, NtEdition.ENTERPRISE])) {
            return
        }
        await queryRunner.query(`
            ALTER TABLE "platform_plan" DROP COLUMN "plan"
        `)
    }

}
