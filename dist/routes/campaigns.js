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
exports.campaignRoutes = void 0;
const express_1 = require("express");
const class_validator_1 = require("class-validator");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const database_1 = require("../config/database");
const Brand_1 = require("../entities/Brand");
const Influencer_1 = require("../entities/Influencer");
const enums_1 = require("../types/enums");
const campaign_1 = require("../services/campaign");
const router = (0, express_1.Router)();
const brandRepo = () => database_1.AppDataSource.getRepository(Brand_1.Brand);
function parsePagination(query) {
    const limit = query.limit != null ? Number(query.limit) : undefined;
    const offset = query.offset != null ? Number(query.offset) : undefined;
    return {
        limit: limit != null && !isNaN(limit) ? Math.max(0, Math.min(100, limit)) : undefined,
        offset: offset != null && !isNaN(offset) ? Math.max(0, offset) : undefined,
    };
}
/** List campaigns (for influencer discovery) - optional auth */
router.get('/', async (req, res) => {
    try {
        const search = req.query.search || '';
        const category = req.query.category || '';
        const platform = req.query.platform || '';
        const { limit, offset } = parsePagination(req.query);
        const result = await (0, campaign_1.listCampaignsForInfluencer)({
            search: search || undefined,
            category: category || undefined,
            platform: platform || undefined,
            limit,
            offset,
        });
        res.json({ success: true, data: result });
    }
    catch (err) {
        console.error('[campaigns GET /] Full error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to list campaigns';
        res.status(500).json({ success: false, message: msg });
    }
});
/** List brand's own campaigns - must be before /:id */
router.get('/mine', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'brand') {
            res.status(403).json({ success: false, message: 'Only brands can access this' });
            return;
        }
        const brand = await brandRepo().findOne({ where: { userId: user.id } });
        if (!brand) {
            res.status(403).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        const { limit, offset } = parsePagination(req.query);
        const result = await (0, campaign_1.listMyCampaigns)(brand.id, { limit, offset });
        res.json({ success: true, data: result });
    }
    catch (err) {
        console.error('[campaigns GET /mine] Full error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to list campaigns';
        res.status(500).json({ success: false, message: msg });
    }
});
/** List influencer's own submitted applications - must be before /:id */
router.get('/my-applications', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'influencer') {
            res.status(403).json({ success: false, message: 'Only influencers can access this' });
            return;
        }
        const influencer = await database_1.AppDataSource.getRepository(Influencer_1.Influencer).findOne({
            where: { userId: user.id },
        });
        if (!influencer) {
            res.status(403).json({ success: false, message: 'Influencer profile not found' });
            return;
        }
        const { limit, offset } = parsePagination(req.query);
        const result = await (0, campaign_1.listMyApplications)(influencer.id, { limit, offset });
        res.json({ success: true, data: result });
    }
    catch (err) {
        console.error('[campaigns GET /my-applications] Full error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to list applications';
        res.status(500).json({ success: false, message: msg });
    }
});
/** Get saved campaign IDs (influencer) - must be before /:id */
router.get('/saved/ids', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'influencer') {
            res.json({ success: true, data: [] });
            return;
        }
        const influencer = await database_1.AppDataSource.getRepository(Influencer_1.Influencer).findOne({
            where: { userId: user.id },
        });
        if (!influencer) {
            res.json({ success: true, data: [] });
            return;
        }
        const ids = await (0, campaign_1.getSavedCampaignIds)(influencer.id);
        res.json({ success: true, data: ids });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to get saved campaigns';
        res.status(500).json({ success: false, message: msg });
    }
});
/** Get single campaign */
router.get('/:id', async (req, res) => {
    try {
        const campaign = await (0, campaign_1.getCampaignById)(req.params.id);
        if (!campaign) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        res.json({ success: true, data: campaign });
    }
    catch (err) {
        console.error('[campaigns GET /:id] Full error:', err);
        const msg = err instanceof Error ? err.message : 'Failed to get campaign';
        res.status(500).json({ success: false, message: msg });
    }
});
/** Create campaign (brand only) */
class CreateCampaignDto {
    title;
    description;
    niche;
    platforms;
    contentType;
    startDate;
    endDate;
    budget;
    minFollowers;
    maxFollowers;
    targetAudience;
    requirements;
    deliverables;
    location;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "niche", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateCampaignDto.prototype, "platforms", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "contentType", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "budget", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "minFollowers", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "maxFollowers", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "targetAudience", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "requirements", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateCampaignDto.prototype, "deliverables", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "location", void 0);
router.post('/', auth_1.authenticate, (0, validate_1.validateBody)(CreateCampaignDto), async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'brand') {
            res.status(403).json({ success: false, message: 'Only brands can create campaigns' });
            return;
        }
        const brand = await brandRepo().findOne({ where: { userId: user.id } });
        if (!brand) {
            res.status(403).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        const campaign = await (0, campaign_1.createCampaign)(brand.id, req.body);
        res.status(201).json({ success: true, data: campaign });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to create campaign';
        res.status(400).json({ success: false, message: msg });
    }
});
/** DTO for PATCH /campaigns/:id */
class UpdateCampaignBodyDto {
    title;
    description;
    niche;
    platforms;
    contentType;
    startDate;
    endDate;
    budget;
    minFollowers;
    maxFollowers;
    targetAudience;
    requirements;
    deliverables;
    location;
    status;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "niche", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateCampaignBodyDto.prototype, "platforms", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "contentType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "budget", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "minFollowers", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "maxFollowers", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "targetAudience", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "requirements", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateCampaignBodyDto.prototype, "deliverables", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "location", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['open', 'closing-soon', 'featured', 'closed']),
    __metadata("design:type", String)
], UpdateCampaignBodyDto.prototype, "status", void 0);
/** Edit campaign (brand only) */
router.patch('/:id', auth_1.authenticate, (0, validate_1.validateBody)(UpdateCampaignBodyDto), async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'brand') {
            res.status(403).json({ success: false, message: 'Only brands can edit campaigns' });
            return;
        }
        const brand = await brandRepo().findOne({ where: { userId: user.id } });
        if (!brand) {
            res.status(403).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        const campaign = await (0, campaign_1.getCampaignByIdInternal)(req.params.id);
        if (!campaign) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        if (campaign.brandId !== brand.id) {
            res.status(403).json({ success: false, message: 'You do not own this campaign' });
            return;
        }
        if (campaign.status === enums_1.CampaignStatus.DELETED) {
            res.status(400).json({ success: false, message: 'Campaign has been deleted' });
            return;
        }
        const body = req.body;
        if (body.status === 'deleted') {
            res.status(400).json({ success: false, message: 'Use DELETE /campaigns/:id to delete a campaign' });
            return;
        }
        const dto = {
            ...body,
            status: body.status,
        };
        const updated = await (0, campaign_1.updateCampaign)(req.params.id, dto);
        res.json({ success: true, data: updated });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update campaign';
        const isNotFound = msg.includes('not found');
        res.status(isNotFound ? 404 : 400).json({ success: false, message: msg });
    }
});
/** Soft-delete campaign (brand only) */
router.delete('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'brand') {
            res.status(403).json({ success: false, message: 'Only brands can delete campaigns' });
            return;
        }
        const brand = await brandRepo().findOne({ where: { userId: user.id } });
        if (!brand) {
            res.status(403).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        const campaign = await (0, campaign_1.getCampaignByIdInternal)(req.params.id);
        if (!campaign) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        if (campaign.brandId !== brand.id) {
            res.status(403).json({ success: false, message: 'You do not own this campaign' });
            return;
        }
        if (campaign.status === enums_1.CampaignStatus.DELETED) {
            res.status(400).json({ success: false, message: 'Campaign is already deleted' });
            return;
        }
        await (0, campaign_1.softDeleteCampaign)(req.params.id);
        res.json({ success: true, data: { deleted: true } });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to delete campaign';
        res.status(400).json({ success: false, message: msg });
    }
});
/** List applications for a campaign (brand only) */
router.get('/:id/applications', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'brand') {
            res.status(403).json({ success: false, message: 'Only brands can view applications' });
            return;
        }
        const brand = await brandRepo().findOne({ where: { userId: user.id } });
        if (!brand) {
            res.status(403).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        const campaign = await (0, campaign_1.getCampaignByIdInternal)(req.params.id);
        if (!campaign) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        if (campaign.brandId !== brand.id) {
            res.status(403).json({ success: false, message: 'You do not own this campaign' });
            return;
        }
        if (campaign.status === enums_1.CampaignStatus.DELETED) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        const { limit, offset } = parsePagination(req.query);
        const result = await (0, campaign_1.listApplicationsForCampaign)(req.params.id, { limit, offset });
        res.json({ success: true, data: result });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to list applications';
        res.status(500).json({ success: false, message: msg });
    }
});
/** DTO for PATCH /:id/applications/:appId */
class UpdateApplicationStatusDto {
    status;
}
__decorate([
    (0, class_validator_1.IsIn)(['accepted', 'rejected']),
    __metadata("design:type", String)
], UpdateApplicationStatusDto.prototype, "status", void 0);
/** Accept or reject an application (brand only) */
router.patch('/:id/applications/:appId', auth_1.authenticate, (0, validate_1.validateBody)(UpdateApplicationStatusDto), async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'brand') {
            res.status(403).json({ success: false, message: 'Only brands can update application status' });
            return;
        }
        const brand = await brandRepo().findOne({ where: { userId: user.id } });
        if (!brand) {
            res.status(403).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        const campaign = await (0, campaign_1.getCampaignByIdInternal)(req.params.id);
        if (!campaign) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        if (campaign.brandId !== brand.id) {
            res.status(403).json({ success: false, message: 'You do not own this campaign' });
            return;
        }
        if (campaign.status === enums_1.CampaignStatus.DELETED) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        const newStatus = req.body.status === 'accepted'
            ? enums_1.ApplicationStatus.ACCEPTED
            : enums_1.ApplicationStatus.REJECTED;
        const app = await (0, campaign_1.updateApplicationStatus)(req.params.id, req.params.appId, newStatus);
        res.json({ success: true, data: app });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update application';
        const isNotFound = msg.includes('not found');
        res.status(isNotFound ? 404 : 400).json({ success: false, message: msg });
    }
});
/** Apply to campaign (influencer) */
class CreateApplicationDto {
    coverLetter;
    proposedContent;
    deliverables;
    timeline;
    socialLinks;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "coverLetter", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "proposedContent", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "deliverables", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "timeline", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "socialLinks", void 0);
router.post('/:id/applications', auth_1.authenticate, (0, validate_1.validateBody)(CreateApplicationDto), async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'influencer') {
            res.status(403).json({ success: false, message: 'Only influencers can apply' });
            return;
        }
        const influencer = await database_1.AppDataSource.getRepository(Influencer_1.Influencer).findOne({
            where: { userId: user.id },
        });
        if (!influencer) {
            res.status(403).json({ success: false, message: 'Influencer profile not found' });
            return;
        }
        const campaignCheck = await (0, campaign_1.getCampaignByIdInternal)(req.params.id);
        if (!campaignCheck) {
            res.status(404).json({ success: false, message: 'Campaign not found' });
            return;
        }
        if ([enums_1.CampaignStatus.CLOSED, enums_1.CampaignStatus.DELETED].includes(campaignCheck.status)) {
            res.status(400).json({ success: false, message: 'This campaign is no longer accepting applications' });
            return;
        }
        const app = await (0, campaign_1.createApplication)(req.params.id, influencer.id, req.body);
        res.status(201).json({ success: true, data: app });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to submit application';
        res.status(400).json({ success: false, message: msg });
    }
});
/** Save / unsave campaign (influencer) */
router.post('/:id/save', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.userType !== 'influencer') {
            res.status(403).json({ success: false, message: 'Only influencers can save campaigns' });
            return;
        }
        const influencer = await database_1.AppDataSource.getRepository(Influencer_1.Influencer).findOne({
            where: { userId: user.id },
        });
        if (!influencer) {
            res.status(403).json({ success: false, message: 'Influencer profile not found' });
            return;
        }
        const result = await (0, campaign_1.toggleSaveCampaign)(influencer.id, req.params.id);
        res.json({ success: true, data: result });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update save status';
        res.status(400).json({ success: false, message: msg });
    }
});
exports.campaignRoutes = router;
//# sourceMappingURL=campaigns.js.map