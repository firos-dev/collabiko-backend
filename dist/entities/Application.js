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
exports.Application = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../types/enums");
const Campaign_1 = require("./Campaign");
const Influencer_1 = require("./Influencer");
const Payment_1 = require("./Payment");
let Application = class Application {
    id;
    campaignId;
    influencerId;
    coverLetter;
    proposedContent;
    deliverables;
    timeline;
    socialLinks;
    status;
    proposedPrice;
    createdAt;
    updatedAt;
    campaign;
    influencer;
    payments;
};
exports.Application = Application;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Application.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'campaign_id', type: 'uuid' }),
    __metadata("design:type", String)
], Application.prototype, "campaignId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'influencer_id', type: 'uuid' }),
    __metadata("design:type", String)
], Application.prototype, "influencerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cover_letter', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Application.prototype, "coverLetter", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'proposed_content', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Application.prototype, "proposedContent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Application.prototype, "deliverables", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Application.prototype, "timeline", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'social_links', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Application.prototype, "socialLinks", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.ApplicationStatus,
        default: enums_1.ApplicationStatus.PENDING,
    }),
    __metadata("design:type", String)
], Application.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'proposed_price', type: 'decimal', precision: 12, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Application.prototype, "proposedPrice", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Application.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Application.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Campaign_1.Campaign, (campaign) => campaign.applications, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'campaign_id' }),
    __metadata("design:type", Campaign_1.Campaign)
], Application.prototype, "campaign", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Influencer_1.Influencer, (influencer) => influencer.applications, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'influencer_id' }),
    __metadata("design:type", Influencer_1.Influencer)
], Application.prototype, "influencer", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Payment_1.Payment, (payment) => payment.application),
    __metadata("design:type", Array)
], Application.prototype, "payments", void 0);
exports.Application = Application = __decorate([
    (0, typeorm_1.Entity)('applications'),
    (0, typeorm_1.Unique)(['campaignId', 'influencerId'])
], Application);
//# sourceMappingURL=Application.js.map