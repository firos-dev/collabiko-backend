"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InfluencerPlatform = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../types/enums");
const Influencer_1 = require("./Influencer");
let InfluencerPlatform = class InfluencerPlatform {
    id;
    influencerId;
    platform;
    handleUrl;
    followers;
    engagementRate;
    avgLikes;
    avgComments;
    createdAt;
    updatedAt;
    influencer;
};
exports.InfluencerPlatform = InfluencerPlatform;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], InfluencerPlatform.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'influencer_id', type: 'uuid' }),
    __metadata("design:type", String)
], InfluencerPlatform.prototype, "influencerId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.Platform,
    }),
    __metadata("design:type", String)
], InfluencerPlatform.prototype, "platform", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'handle_url', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], InfluencerPlatform.prototype, "handleUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], InfluencerPlatform.prototype, "followers", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'engagement_rate', type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], InfluencerPlatform.prototype, "engagementRate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'avg_likes', type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], InfluencerPlatform.prototype, "avgLikes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'avg_comments', type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], InfluencerPlatform.prototype, "avgComments", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], InfluencerPlatform.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], InfluencerPlatform.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Influencer_1.Influencer, (influencer) => influencer.platforms, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'influencer_id' }),
    __metadata("design:type", Influencer_1.Influencer)
], InfluencerPlatform.prototype, "influencer", void 0);
exports.InfluencerPlatform = InfluencerPlatform = __decorate([
    (0, typeorm_1.Entity)('influencer_platforms'),
    (0, typeorm_1.Unique)(['influencerId', 'platform'])
], InfluencerPlatform);
//# sourceMappingURL=InfluencerPlatform.js.map