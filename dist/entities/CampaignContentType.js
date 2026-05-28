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
exports.CampaignContentType = void 0;
const typeorm_1 = require("typeorm");
const Campaign_1 = require("./Campaign");
let CampaignContentType = class CampaignContentType {
    id;
    campaignId;
    contentType;
    campaign;
};
exports.CampaignContentType = CampaignContentType;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], CampaignContentType.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'campaign_id', type: 'uuid' }),
    __metadata("design:type", String)
], CampaignContentType.prototype, "campaignId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'content_type', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], CampaignContentType.prototype, "contentType", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Campaign_1.Campaign, (campaign) => campaign.contentTypes, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'campaign_id' }),
    __metadata("design:type", Campaign_1.Campaign)
], CampaignContentType.prototype, "campaign", void 0);
exports.CampaignContentType = CampaignContentType = __decorate([
    (0, typeorm_1.Entity)('campaign_content_types'),
    (0, typeorm_1.Unique)(['campaignId', 'contentType'])
], CampaignContentType);
//# sourceMappingURL=CampaignContentType.js.map