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
exports.Campaign = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../types/enums");
const Brand_1 = require("./Brand");
const CampaignPlatform_1 = require("./CampaignPlatform");
const CampaignContentType_1 = require("./CampaignContentType");
const CampaignDeliverable_1 = require("./CampaignDeliverable");
const CampaignNiche_1 = require("./CampaignNiche");
const Application_1 = require("./Application");
const Message_1 = require("./Message");
const SavedCampaign_1 = require("./SavedCampaign");
let Campaign = class Campaign {
    id;
    brandId;
    title;
    description;
    category;
    niche;
    budget;
    budgetMin;
    budgetMax;
    duration;
    startDate;
    endDate;
    deadline;
    location;
    targetAudience;
    requirements;
    minFollowers;
    maxFollowers;
    engagementRequirement;
    status;
    applicantsCount;
    deletedAt;
    createdAt;
    updatedAt;
    brand;
    platforms;
    contentTypes;
    deliverables;
    niches;
    applications;
    messages;
    savedBy;
};
exports.Campaign = Campaign;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Campaign.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'brand_id', type: 'uuid' }),
    __metadata("design:type", String)
], Campaign.prototype, "brandId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Campaign.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Campaign.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Campaign.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "niche", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "budget", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'budget_min', type: 'decimal', precision: 12, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "budgetMin", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'budget_max', type: 'decimal', precision: 12, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "budgetMax", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "duration", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "deadline", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'target_audience', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "targetAudience", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "requirements", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'min_followers', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "minFollowers", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_followers', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "maxFollowers", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'engagement_requirement', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Campaign.prototype, "engagementRequirement", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.CampaignStatus,
        default: enums_1.CampaignStatus.OPEN,
    }),
    __metadata("design:type", String)
], Campaign.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'applicants_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Campaign.prototype, "applicantsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'deleted_at', type: 'timestamp', nullable: true, default: null }),
    __metadata("design:type", Object)
], Campaign.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Campaign.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Campaign.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Brand_1.Brand, (brand) => brand.campaigns, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'brand_id' }),
    __metadata("design:type", Brand_1.Brand)
], Campaign.prototype, "brand", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => CampaignPlatform_1.CampaignPlatform, (cp) => cp.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "platforms", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => CampaignContentType_1.CampaignContentType, (ct) => ct.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "contentTypes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => CampaignDeliverable_1.CampaignDeliverable, (d) => d.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "deliverables", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => CampaignNiche_1.CampaignNiche, (n) => n.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "niches", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Application_1.Application, (application) => application.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "applications", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Message_1.Message, (message) => message.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "messages", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => SavedCampaign_1.SavedCampaign, (saved) => saved.campaign),
    __metadata("design:type", Array)
], Campaign.prototype, "savedBy", void 0);
exports.Campaign = Campaign = __decorate([
    (0, typeorm_1.Entity)('campaigns')
], Campaign);
//# sourceMappingURL=Campaign.js.map