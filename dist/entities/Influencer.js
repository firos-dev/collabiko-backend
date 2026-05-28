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
exports.Influencer = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./User");
const InfluencerPlatform_1 = require("./InfluencerPlatform");
const InfluencerNiche_1 = require("./InfluencerNiche");
const InfluencerAnalytics_1 = require("./InfluencerAnalytics");
const InfluencerPost_1 = require("./InfluencerPost");
const Application_1 = require("./Application");
const SavedCampaign_1 = require("./SavedCampaign");
let Influencer = class Influencer {
    id;
    userId;
    username;
    bio;
    location;
    website;
    coverImageUrl;
    verified;
    totalFollowers;
    avgEngagement;
    contentRating;
    responseRate;
    responseTime;
    collaborationsCount;
    rating;
    reviewsCount;
    priceRange;
    createdAt;
    updatedAt;
    user;
    platforms;
    niches;
    analytics;
    posts;
    applications;
    savedCampaigns;
};
exports.Influencer = Influencer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Influencer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid', unique: true }),
    __metadata("design:type", String)
], Influencer.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, unique: true }),
    __metadata("design:type", String)
], Influencer.prototype, "username", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "bio", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "website", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cover_image_url', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "coverImageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Influencer.prototype, "verified", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_followers', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "totalFollowers", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'avg_engagement', type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "avgEngagement", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'content_rating', type: 'decimal', precision: 3, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "contentRating", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'response_rate', type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "responseRate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'response_time', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "responseTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'collaborations_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Influencer.prototype, "collaborationsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reviews_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Influencer.prototype, "reviewsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'price_range', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Influencer.prototype, "priceRange", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Influencer.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Influencer.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => User_1.User, (user) => user.influencer, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", User_1.User)
], Influencer.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => InfluencerPlatform_1.InfluencerPlatform, (platform) => platform.influencer),
    __metadata("design:type", Array)
], Influencer.prototype, "platforms", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => InfluencerNiche_1.InfluencerNiche, (niche) => niche.influencer),
    __metadata("design:type", Array)
], Influencer.prototype, "niches", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => InfluencerAnalytics_1.InfluencerAnalytics, (analytics) => analytics.influencer),
    __metadata("design:type", Array)
], Influencer.prototype, "analytics", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => InfluencerPost_1.InfluencerPost, (post) => post.influencer),
    __metadata("design:type", Array)
], Influencer.prototype, "posts", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Application_1.Application, (application) => application.influencer),
    __metadata("design:type", Array)
], Influencer.prototype, "applications", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => SavedCampaign_1.SavedCampaign, (saved) => saved.influencer),
    __metadata("design:type", Array)
], Influencer.prototype, "savedCampaigns", void 0);
exports.Influencer = Influencer = __decorate([
    (0, typeorm_1.Entity)('influencers')
], Influencer);
//# sourceMappingURL=Influencer.js.map