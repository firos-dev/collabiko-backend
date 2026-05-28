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
exports.SavedCampaign = void 0;
const typeorm_1 = require("typeorm");
const Influencer_1 = require("./Influencer");
const Campaign_1 = require("./Campaign");
let SavedCampaign = class SavedCampaign {
    id;
    influencerId;
    campaignId;
    savedAt;
    influencer;
    campaign;
};
exports.SavedCampaign = SavedCampaign;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], SavedCampaign.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'influencer_id', type: 'uuid' }),
    __metadata("design:type", String)
], SavedCampaign.prototype, "influencerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'campaign_id', type: 'uuid' }),
    __metadata("design:type", String)
], SavedCampaign.prototype, "campaignId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'saved_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", Date)
], SavedCampaign.prototype, "savedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Influencer_1.Influencer, (influencer) => influencer.savedCampaigns, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'influencer_id' }),
    __metadata("design:type", Influencer_1.Influencer)
], SavedCampaign.prototype, "influencer", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Campaign_1.Campaign, (campaign) => campaign.savedBy, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'campaign_id' }),
    __metadata("design:type", Campaign_1.Campaign)
], SavedCampaign.prototype, "campaign", void 0);
exports.SavedCampaign = SavedCampaign = __decorate([
    (0, typeorm_1.Entity)('saved_campaigns'),
    (0, typeorm_1.Unique)(['influencerId', 'campaignId'])
], SavedCampaign);
//# sourceMappingURL=SavedCampaign.js.map