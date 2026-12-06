"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddSocialPlatformsEnumValues20261108000000 = void 0;
class AddSocialPlatformsEnumValues20261108000000 {
    async up(queryRunner) {
        const enumTypes = [
            'campaign_platforms_platform_enum',
            'influencer_platforms_platform_enum',
            'platform_enum',
        ];
        const newValues = ['whatsapp', 'threads', 'x.com', 'x'];
        for (const enumType of enumTypes) {
            for (const val of newValues) {
                await queryRunner.query(`DO $$ BEGIN
             IF EXISTS (SELECT 1 FROM pg_type WHERE typname = '${enumType}') THEN
               ALTER TYPE ${enumType} ADD VALUE IF NOT EXISTS '${val}';
             END IF;
           END $$;`);
            }
        }
    }
    async down(_queryRunner) {
        // PostgreSQL enum values cannot be dropped without recreating the enum type.
    }
}
exports.AddSocialPlatformsEnumValues20261108000000 = AddSocialPlatformsEnumValues20261108000000;
//# sourceMappingURL=20261108000000-AddSocialPlatformsEnumValues.js.map