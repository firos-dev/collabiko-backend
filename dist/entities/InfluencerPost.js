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
exports.InfluencerPost = void 0;
const typeorm_1 = require("typeorm");
const Influencer_1 = require("./Influencer");
let InfluencerPost = class InfluencerPost {
    id;
    influencerId;
    imageUrl;
    likesCount;
    commentsCount;
    sharesCount;
    postedAt;
    createdAt;
    influencer;
};
exports.InfluencerPost = InfluencerPost;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], InfluencerPost.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'influencer_id', type: 'uuid' }),
    __metadata("design:type", String)
], InfluencerPost.prototype, "influencerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], InfluencerPost.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'likes_count', type: 'int', nullable: true }),
    __metadata("design:type", Object)
], InfluencerPost.prototype, "likesCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'comments_count', type: 'int', nullable: true }),
    __metadata("design:type", Object)
], InfluencerPost.prototype, "commentsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'shares_count', type: 'int', nullable: true }),
    __metadata("design:type", Object)
], InfluencerPost.prototype, "sharesCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'posted_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Object)
], InfluencerPost.prototype, "postedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], InfluencerPost.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Influencer_1.Influencer, (influencer) => influencer.posts, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'influencer_id' }),
    __metadata("design:type", Influencer_1.Influencer)
], InfluencerPost.prototype, "influencer", void 0);
exports.InfluencerPost = InfluencerPost = __decorate([
    (0, typeorm_1.Entity)('influencer_posts')
], InfluencerPost);
//# sourceMappingURL=InfluencerPost.js.map