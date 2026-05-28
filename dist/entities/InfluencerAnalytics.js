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
exports.InfluencerAnalytics = void 0;
const typeorm_1 = require("typeorm");
const Influencer_1 = require("./Influencer");
let InfluencerAnalytics = class InfluencerAnalytics {
    id;
    influencerId;
    metricType;
    period;
    periodDate;
    value;
    platform;
    metadata;
    createdAt;
    influencer;
};
exports.InfluencerAnalytics = InfluencerAnalytics;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], InfluencerAnalytics.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'influencer_id', type: 'uuid' }),
    __metadata("design:type", String)
], InfluencerAnalytics.prototype, "influencerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'metric_type', type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], InfluencerAnalytics.prototype, "metricType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], InfluencerAnalytics.prototype, "period", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'period_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], InfluencerAnalytics.prototype, "periodDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 15, scale: 4, nullable: true }),
    __metadata("design:type", Object)
], InfluencerAnalytics.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], InfluencerAnalytics.prototype, "platform", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], InfluencerAnalytics.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], InfluencerAnalytics.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Influencer_1.Influencer, (influencer) => influencer.analytics, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'influencer_id' }),
    __metadata("design:type", Influencer_1.Influencer)
], InfluencerAnalytics.prototype, "influencer", void 0);
exports.InfluencerAnalytics = InfluencerAnalytics = __decorate([
    (0, typeorm_1.Entity)('influencer_analytics')
], InfluencerAnalytics);
//# sourceMappingURL=InfluencerAnalytics.js.map