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
exports.CampaignDeliverable = void 0;
const typeorm_1 = require("typeorm");
const Campaign_1 = require("./Campaign");
let CampaignDeliverable = class CampaignDeliverable {
    id;
    campaignId;
    description;
    sortOrder;
    campaign;
};
exports.CampaignDeliverable = CampaignDeliverable;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], CampaignDeliverable.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'campaign_id', type: 'uuid' }),
    __metadata("design:type", String)
], CampaignDeliverable.prototype, "campaignId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], CampaignDeliverable.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sort_order', type: 'int', nullable: true }),
    __metadata("design:type", Object)
], CampaignDeliverable.prototype, "sortOrder", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Campaign_1.Campaign, (campaign) => campaign.deliverables, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'campaign_id' }),
    __metadata("design:type", Campaign_1.Campaign)
], CampaignDeliverable.prototype, "campaign", void 0);
exports.CampaignDeliverable = CampaignDeliverable = __decorate([
    (0, typeorm_1.Entity)('campaign_deliverables')
], CampaignDeliverable);
//# sourceMappingURL=CampaignDeliverable.js.map