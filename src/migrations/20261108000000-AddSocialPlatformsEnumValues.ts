import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSocialPlatformsEnumValues20261108000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const enumTypes = [
      'campaign_platforms_platform_enum',
      'influencer_platforms_platform_enum',
      'platform_enum',
    ];

    const newValues = ['whatsapp', 'threads', 'x.com', 'x'];

    for (const enumType of enumTypes) {
      for (const val of newValues) {
        await queryRunner.query(
          `DO $$ BEGIN
             IF EXISTS (SELECT 1 FROM pg_type WHERE typname = '${enumType}') THEN
               ALTER TYPE ${enumType} ADD VALUE IF NOT EXISTS '${val}';
             END IF;
           END $$;`
        );
      }
    }
  }

  public async down(_queryRunner: QueryRunner): Promise<void> {
    // PostgreSQL enum values cannot be dropped without recreating the enum type.
  }
}

