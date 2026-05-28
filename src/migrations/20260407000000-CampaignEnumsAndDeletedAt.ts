import { MigrationInterface, QueryRunner } from 'typeorm';

export class CampaignEnumsAndDeletedAt20260407000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE application_status ADD VALUE IF NOT EXISTS 'expired'`
    );
    await queryRunner.query(
      `ALTER TYPE campaign_status ADD VALUE IF NOT EXISTS 'deleted'`
    );
    await queryRunner.query(
      `ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // NOTE: PostgreSQL does not support removing enum values without recreating the type.
    // The 'expired' value in application_status and 'deleted' value in campaign_status
    // cannot be removed here. Roll back application code before running this.
    await queryRunner.query(
      `ALTER TABLE campaigns DROP COLUMN IF EXISTS deleted_at`
    );
  }
}
