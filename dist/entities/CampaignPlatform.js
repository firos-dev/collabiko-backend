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
exports.CampaignPlatform = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../types/enums");
const Campaign_1 = require("./Campaign");
let CampaignPlatform = class CampaignPlatform {
    id;
    campaignId;
    platform;
    campaign;
};
exports.CampaignPlatform = CampaignPlatform;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], CampaignPlatform.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'campaign_id', type: 'uuid' }),
    __metadata("design:type", String)
], CampaignPlatform.prototype, "campaignId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.Platform,
    }),
    __metadata("design:type", String)
], CampaignPlatform.prototype, "platform", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Campaign_1.Campaign, (campaign) => campaign.platforms, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'campaign_id' }),
    __metadata("design:type", Campaign_1.Campaign)
], CampaignPlatform.prototype, "campaign", void 0);
exports.CampaignPlatform = CampaignPlatform = __decorate([
    (0, typeorm_1.Entity)('campaign_platforms'),
    (0, typeorm_1.Unique)(['campaignId', 'platform'])
], CampaignPlatform);
//# sourceMappingURL=CampaignPlatform.js.map