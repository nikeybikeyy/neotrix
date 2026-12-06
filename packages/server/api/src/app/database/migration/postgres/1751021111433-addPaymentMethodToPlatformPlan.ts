import { NtEdition } from '@neotrix/shared'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { isNotOneOfTheseEditions } from '../../database-common'

export class AddPaymentMethodToPlatformPlan1751021111433 implements MigrationInterface {
    name = 'AddPaymentMethodToPlatformPlan1751021111433'

    public async up(queryRunner: QueryRunner): Promise<void> {
        if (isNotOneOfTheseEditions([NtEdition.CLOUD, NtEdition.ENTERPRISE])) {
            return
        }
        await queryRunner.query(`
            ALTER TABLE "platform_plan"
            ADD "stripePaymentMethod" character varying
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        if (isNotOneOfTheseEditions([NtEdition.CLOUD, NtEdition.ENTERPRISE])) {
            return
        }
        await queryRunner.query(`
            ALTER TABLE "platform_plan" DROP COLUMN "stripePaymentMethod"
        `)
    }

}
