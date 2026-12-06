"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCampaign = createCampaign;
exports.listCampaignsForInfluencer = listCampaignsForInfluencer;
exports.getCampaignById = getCampaignById;
exports.getCampaignByIdInternal = getCampaignByIdInternal;
exports.createApplication = createApplication;
exports.toggleSaveCampaign = toggleSaveCampaign;
exports.getSavedCampaignIds = getSavedCampaignIds;
exports.expireApplicationsForCampaign = expireApplicationsForCampaign;
exports.listMyCampaigns = listMyCampaigns;
exports.updateCampaign = updateCampaign;
exports.softDeleteCampaign = softDeleteCampaign;
exports.listApplicationsForCampaign = listApplicationsForCampaign;
exports.updateApplicationStatus = updateApplicationStatus;
exports.listMyApplications = listMyApplications;
const database_1 = require("../config/database");
const Campaign_1 = require("../entities/Campaign");
const CampaignPlatform_1 = require("../entities/CampaignPlatform");
const CampaignDeliverable_1 = require("../entities/CampaignDeliverable");
const CampaignContentType_1 = require("../entities/CampaignContentType");
const CampaignNiche_1 = require("../entities/CampaignNiche");
const Application_1 = require("../entities/Application");
const Influencer_1 = require("../entities/Influencer");
const SavedCampaign_1 = require("../entities/SavedCampaign");
const Brand_1 = require("../entities/Brand");
const enums_1 = require("../types/enums");
const Notification_1 = require("../entities/Notification");
const notificationEvents_1 = require("./notificationEvents");
const campaignRepo = () => database_1.AppDataSource.getRepository(Campaign_1.Campaign);
const brandRepo = () => database_1.AppDataSource.getRepository(Brand_1.Brand);
const appRepo = () => database_1.AppDataSource.getRepository(Application_1.Application);
const savedRepo = () => database_1.AppDataSource.getRepository(SavedCampaign_1.SavedCampaign);
async function createCampaign(brandId, dto) {
    const brand = await brandRepo().findOne({ where: { id: brandId } });
    if (!brand)
        throw new Error('Brand not found');
    const campaign = campaignRepo().create({
        brandId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        category: dto.niche || 'General',
        niche: dto.niche || null,
        budget: dto.budget ? String(dto.budget) : null,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        deadline: dto.endDate ? new Date(dto.endDate) : null,
        location: dto.location ?? 'Remote',
        targetAudience: dto.targetAudience ?? null,
        requirements: dto.requirements ?? null,
        minFollowers: dto.minFollowers ?? null,
        maxFollowers: dto.maxFollowers ?? null,
        status: enums_1.CampaignStatus.OPEN,
    });
    await campaignRepo().save(campaign);
    for (const p of dto.platforms || []) {
        const platform = enums_1.PLATFORM_MAP[p] ?? p;
        if (Object.values(enums_1.Platform).includes(platform)) {
            const cp = database_1.AppDataSource.getRepository(CampaignPlatform_1.CampaignPlatform).create({
                campaignId: campaign.id,
                platform,
            });
            await database_1.AppDataSource.getRepository(CampaignPlatform_1.CampaignPlatform).save(cp);
        }
    }
    if (dto.contentType) {
        await database_1.AppDataSource.getRepository(CampaignContentType_1.CampaignContentType).save({
            campaignId: campaign.id,
            contentType: dto.contentType,
        });
    }
    if (dto.niche) {
        await database_1.AppDataSource.getRepository(CampaignNiche_1.CampaignNiche).save({
            campaignId: campaign.id,
            niche: dto.niche,
        });
    }
    for (let i = 0; i < (dto.deliverables || []).length; i++) {
        const desc = dto.deliverables[i]?.trim();
        if (desc) {
            await database_1.AppDataSource.getRepository(CampaignDeliverable_1.CampaignDeliverable).save({
                campaignId: campaign.id,
                description: desc,
                sortOrder: i,
            });
        }
    }
    return campaign;
}
async function listCampaignsForInfluencer(query) {
    const qb = campaignRepo()
        .createQueryBuilder('c')
        .leftJoinAndSelect('c.brand', 'brand')
        .leftJoinAndSelect('brand.user', 'user')
        .leftJoinAndSelect('c.platforms', 'platforms')
        .leftJoinAndSelect('c.deliverables', 'deliverables')
        .where('c.status IN (:...statuses)', {
        statuses: [enums_1.CampaignStatus.OPEN, enums_1.CampaignStatus.FEATURED, enums_1.CampaignStatus.CLOSING_SOON],
    });
    if (query.search?.trim()) {
        const term = `%${query.search.trim().toLowerCase()}%`;
        qb.andWhere('(LOWER(c.title) LIKE :term OR LOWER(c.description) LIKE :term)', { term });
    }
    if (query.category?.trim()) {
        qb.andWhere('c.category = :cat', { cat: query.category });
    }
    if (query.platform?.trim()) {
        const rawPlatform = query.platform.trim();
        const mapped = enums_1.PLATFORM_MAP[rawPlatform] ?? rawPlatform.toLowerCase();
        if (mapped === enums_1.Platform.X || mapped === enums_1.Platform.TWITTER) {
            qb.andWhere('platforms.platform IN (:...platList)', { platList: [enums_1.Platform.X, enums_1.Platform.TWITTER] });
        }
        else {
            qb.andWhere('platforms.platform = :platform', { platform: mapped });
        }
    }
    const limit = Math.min(query.limit ?? 50, 100);
    const offset = query.offset ?? 0;
    qb.orderBy('c.createdAt', 'DESC').take(limit).skip(offset);
    const [items, total] = await qb.getManyAndCount();
    return { items, total };
}
async function getCampaignById(id) {
    const campaign = await campaignRepo().findOne({
        where: { id },
        relations: ['brand', 'brand.user', 'platforms', 'deliverables', 'contentTypes', 'niches'],
    });
    if (campaign?.status === enums_1.CampaignStatus.DELETED)
        return null;
    return campaign;
}
async function getCampaignByIdInternal(id) {
    return campaignRepo().findOne({
        where: { id },
        relations: ['brand', 'platforms', 'deliverables', 'contentTypes', 'niches'],
    });
}
async function createApplication(campaignId, influencerId, dto) {
    const qr = database_1.AppDataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
        const campaign = await qr.manager.findOne(Campaign_1.Campaign, {
            where: { id: campaignId },
            relations: ['brand'],
        });
        if (!campaign)
            throw new Error('Campaign not found');
        if ([enums_1.CampaignStatus.CLOSED, enums_1.CampaignStatus.DELETED].includes(campaign.status)) {
            throw new Error('This campaign is no longer accepting applications');
        }
        const existing = await qr.manager.findOne(Application_1.Application, {
            where: { campaignId, influencerId },
            lock: { mode: 'pessimistic_write' },
        });
        if (existing)
            throw new Error('You have already applied to this campaign');
        // Load influencer for username
        const influencer = await qr.manager.findOne(Influencer_1.Influencer, { where: { id: influencerId } });
        if (!influencer)
            throw new Error('Influencer not found');
        const app = qr.manager.create(Application_1.Application, {
            campaignId,
            influencerId,
            coverLetter: dto.coverLetter?.trim() || null,
            proposedContent: dto.proposedContent?.trim() || null,
            deliverables: dto.deliverables?.trim() || null,
            timeline: dto.timeline?.trim() || null,
            socialLinks: dto.socialLinks?.trim() || null,
        });
        await qr.manager.save(Application_1.Application, app);
        await qr.manager.increment(Campaign_1.Campaign, { id: campaignId }, 'applicantsCount', 1);
        // Notify the brand
        let brandNotification = null;
        if (campaign.brand?.userId) {
            brandNotification = await qr.manager.save(Notification_1.Notification, qr.manager.create(Notification_1.Notification, {
                userId: campaign.brand.userId,
                type: enums_1.NotificationType.APPLICATION,
                title: 'New Application',
                message: `${influencer.username} applied to your campaign "${campaign.title}".`,
                relatedEntityType: 'application',
                relatedEntityId: app.id,
                readAt: null,
            }));
        }
        await qr.commitTransaction();
        if (brandNotification) {
            (0, notificationEvents_1.emitNotification)(brandNotification);
        }
        return app;
    }
    catch (err) {
        await qr.rollbackTransaction();
        throw err;
    }
    finally {
        await qr.release();
    }
}
async function toggleSaveCampaign(influencerId, campaignId) {
    const existing = await savedRepo().findOne({ where: { influencerId, campaignId } });
    if (existing) {
        await savedRepo().remove(existing);
        return { saved: false };
    }
    await savedRepo().save({ influencerId, campaignId });
    return { saved: true };
}
async function getSavedCampaignIds(influencerId) {
    const list = await savedRepo().find({
        where: { influencerId },
        select: ['campaignId'],
    });
    return list.map((s) => s.campaignId);
}
/**
 * Expires all PENDING applications for a campaign and notifies affected influencers.
 * Must be called inside an active QueryRunner transaction.
 */
async function expireApplicationsForCampaign(qr, campaignId, campaignTitle) {
    const pending = await qr.manager
        .createQueryBuilder(Application_1.Application, 'app')
        .leftJoinAndSelect('app.influencer', 'influencer')
        .where('app.campaignId = :campaignId', { campaignId })
        .andWhere('app.status = :status', { status: enums_1.ApplicationStatus.PENDING })
        .getMany();
    if (pending.length === 0)
        return;
    const ids = pending.map((a) => a.id);
    await qr.manager
        .createQueryBuilder()
        .update(Application_1.Application)
        .set({ status: enums_1.ApplicationStatus.EXPIRED })
        .whereInIds(ids)
        .execute();
    const notifications = pending
        .filter((app) => app.influencer != null)
        .map((app) => qr.manager.create(Notification_1.Notification, {
        userId: app.influencer.userId,
        type: enums_1.NotificationType.APPLICATION,
        title: 'Campaign Closed',
        message: `The campaign '${campaignTitle}' has closed. Your application has expired.`,
        relatedEntityType: 'campaign',
        relatedEntityId: campaignId,
        readAt: null,
    }));
    const savedNotifs = await qr.manager.save(Notification_1.Notification, notifications);
    savedNotifs.forEach(notificationEvents_1.emitNotification);
}
async function listMyCampaigns(brandId, query) {
    const limit = Math.min(query.limit ?? 50, 100);
    const offset = query.offset ?? 0;
    const [items, total] = await campaignRepo()
        .createQueryBuilder('c')
        .leftJoinAndSelect('c.brand', 'brand')
        .leftJoinAndSelect('c.platforms', 'platforms')
        .leftJoinAndSelect('c.deliverables', 'deliverables')
        .where('c.brandId = :brandId', { brandId })
        .andWhere('c.status != :deleted', { deleted: enums_1.CampaignStatus.DELETED })
        .orderBy('c.createdAt', 'DESC')
        .take(limit)
        .skip(offset)
        .getManyAndCount();
    return { items, total };
}
async function updateCampaign(campaignId, dto) {
    const qr = database_1.AppDataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
        const campaign = await qr.manager.findOne(Campaign_1.Campaign, { where: { id: campaignId } });
        if (!campaign)
            throw new Error('Campaign not found');
        if (campaign.status === enums_1.CampaignStatus.DELETED)
            throw new Error('Campaign has been deleted');
        if (dto.title !== undefined)
            campaign.title = dto.title.trim();
        if (dto.description !== undefined)
            campaign.description = dto.description.trim();
        if (dto.niche !== undefined) {
            campaign.niche = dto.niche || null;
            campaign.category = dto.niche || campaign.category;
        }
        if (dto.budget !== undefined)
            campaign.budget = dto.budget || null;
        if (dto.location !== undefined)
            campaign.location = dto.location || null;
        if (dto.targetAudience !== undefined)
            campaign.targetAudience = dto.targetAudience || null;
        if (dto.requirements !== undefined)
            campaign.requirements = dto.requirements || null;
        if (dto.minFollowers !== undefined)
            campaign.minFollowers = dto.minFollowers || null;
        if (dto.maxFollowers !== undefined)
            campaign.maxFollowers = dto.maxFollowers || null;
        if (dto.startDate !== undefined)
            campaign.startDate = dto.startDate ? new Date(dto.startDate) : null;
        if (dto.endDate !== undefined)
            campaign.endDate = dto.endDate ? new Date(dto.endDate) : null;
        const previousStatus = campaign.status;
        if (dto.status !== undefined)
            campaign.status = dto.status;
        await qr.manager.save(Campaign_1.Campaign, campaign);
        if (dto.platforms !== undefined) {
            await qr.manager.delete(CampaignPlatform_1.CampaignPlatform, { campaignId });
            const seen = new Set();
            for (const p of dto.platforms) {
                const platform = enums_1.PLATFORM_MAP[p] ?? p;
                if (Object.values(enums_1.Platform).includes(platform) && !seen.has(platform)) {
                    seen.add(platform);
                    await qr.manager.save(CampaignPlatform_1.CampaignPlatform, qr.manager.create(CampaignPlatform_1.CampaignPlatform, { campaignId, platform }));
                }
            }
        }
        if (dto.deliverables !== undefined) {
            await qr.manager.delete(CampaignDeliverable_1.CampaignDeliverable, { campaignId });
            for (let i = 0; i < dto.deliverables.length; i++) {
                const desc = dto.deliverables[i]?.trim();
                if (desc) {
                    await qr.manager.save(CampaignDeliverable_1.CampaignDeliverable, qr.manager.create(CampaignDeliverable_1.CampaignDeliverable, { campaignId, description: desc, sortOrder: i }));
                }
            }
        }
        if (dto.contentType !== undefined) {
            await qr.manager.delete(CampaignContentType_1.CampaignContentType, { campaignId });
            if (dto.contentType) {
                await qr.manager.save(CampaignContentType_1.CampaignContentType, qr.manager.create(CampaignContentType_1.CampaignContentType, { campaignId, contentType: dto.contentType }));
            }
        }
        if (dto.niche !== undefined) {
            await qr.manager.delete(CampaignNiche_1.CampaignNiche, { campaignId });
            if (dto.niche) {
                await qr.manager.save(CampaignNiche_1.CampaignNiche, qr.manager.create(CampaignNiche_1.CampaignNiche, { campaignId, niche: dto.niche }));
            }
        }
        if (dto.status === enums_1.CampaignStatus.CLOSED && previousStatus !== enums_1.CampaignStatus.CLOSED) {
            await expireApplicationsForCampaign(qr, campaignId, campaign.title);
        }
        await qr.commitTransaction();
        return (await campaignRepo().findOne({
            where: { id: campaignId },
            relations: ['platforms'],
        }));
    }
    catch (err) {
        await qr.rollbackTransaction();
        throw err;
    }
    finally {
        await qr.release();
    }
}
async function softDeleteCampaign(campaignId) {
    const qr = database_1.AppDataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
        const campaign = await qr.manager.findOne(Campaign_1.Campaign, { where: { id: campaignId } });
        if (!campaign)
            throw new Error('Campaign not found');
        if (campaign.status === enums_1.CampaignStatus.DELETED)
            throw new Error('Campaign is already deleted');
        campaign.status = enums_1.CampaignStatus.DELETED;
        campaign.deletedAt = new Date();
        campaign.applicantsCount = 0;
        await qr.manager.save(Campaign_1.Campaign, campaign);
        await expireApplicationsForCampaign(qr, campaignId, campaign.title);
        await qr.commitTransaction();
    }
    catch (err) {
        await qr.rollbackTransaction();
        throw err;
    }
    finally {
        await qr.release();
    }
}
async function listApplicationsForCampaign(campaignId, query) {
    const limit = Math.min(query.limit ?? 50, 100);
    const offset = query.offset ?? 0;
    const appRepo = database_1.AppDataSource.getRepository(Application_1.Application);
    const [items, total] = await appRepo
        .createQueryBuilder('app')
        .leftJoinAndSelect('app.influencer', 'influencer')
        .leftJoinAndSelect('influencer.user', 'user')
        .leftJoinAndSelect('influencer.platforms', 'platforms')
        .leftJoinAndSelect('influencer.niches', 'niches')
        .where('app.campaignId = :campaignId', { campaignId })
        .orderBy('app.createdAt', 'DESC')
        .take(limit)
        .skip(offset)
        .getManyAndCount();
    const shaped = items.map((app) => ({
        id: app.id,
        status: app.status,
        coverLetter: app.coverLetter,
        proposedContent: app.proposedContent,
        deliverables: app.deliverables,
        timeline: app.timeline,
        socialLinks: app.socialLinks,
        proposedPrice: app.proposedPrice,
        createdAt: app.createdAt,
        influencer: {
            id: app.influencer.id,
            username: app.influencer.username,
            name: app.influencer.user?.fullname ?? null,
            avatarUrl: app.influencer.user?.avatarUrl ?? null,
            bio: app.influencer.bio ?? null,
            location: app.influencer.location ?? null,
            verified: app.influencer.verified ?? false,
            totalFollowers: app.influencer.totalFollowers,
            avgEngagement: app.influencer.avgEngagement ?? null,
            rating: app.influencer.rating ?? null,
            reviewsCount: app.influencer.reviewsCount ?? 0,
            collaborationsCount: app.influencer.collaborationsCount ?? 0,
            niches: (app.influencer.niches || []).map((n) => n.niche),
            platforms: (app.influencer.platforms || []).map((p) => ({
                platform: p.platform,
                followers: p.followers,
            })),
        },
    }));
    return { items: shaped, total };
}
async function updateApplicationStatus(campaignId, appId, newStatus) {
    const qr = database_1.AppDataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
        const app = await qr.manager.findOne(Application_1.Application, {
            where: { id: appId },
            relations: ['influencer', 'campaign'],
        });
        if (!app || app.campaignId !== campaignId)
            throw new Error('Application not found');
        if (app.status !== enums_1.ApplicationStatus.PENDING) {
            throw new Error('Only pending applications can be accepted or rejected');
        }
        app.status = newStatus;
        await qr.manager.save(Application_1.Application, app);
        let influencerNotification = null;
        if (app.influencer) {
            const isAccepted = newStatus === enums_1.ApplicationStatus.ACCEPTED;
            influencerNotification = await qr.manager.save(Notification_1.Notification, qr.manager.create(Notification_1.Notification, {
                userId: app.influencer.userId,
                type: enums_1.NotificationType.APPLICATION,
                title: isAccepted ? 'Application Accepted' : 'Application Update',
                message: isAccepted
                    ? `Congratulations! Your application for "${app.campaign?.title || 'the campaign'}" has been accepted.`
                    : `Your application for "${app.campaign?.title || 'the campaign'}" was not selected.`,
                relatedEntityType: 'application',
                relatedEntityId: app.id,
                readAt: null,
            }));
        }
        await qr.commitTransaction();
        if (influencerNotification) {
            (0, notificationEvents_1.emitNotification)(influencerNotification);
        }
        // Return a shaped response instead of the raw entity
        return {
            id: app.id,
            status: app.status,
            campaignId: app.campaignId,
            influencerId: app.influencerId,
            createdAt: app.createdAt,
        };
    }
    catch (err) {
        await qr.rollbackTransaction();
        throw err;
    }
    finally {
        await qr.release();
    }
}
async function listMyApplications(influencerId, query) {
    const limit = Math.min(query.limit ?? 50, 100);
    const offset = query.offset ?? 0;
    const appRepo = database_1.AppDataSource.getRepository(Application_1.Application);
    const [items, total] = await appRepo
        .createQueryBuilder('app')
        .leftJoinAndSelect('app.campaign', 'campaign')
        .leftJoinAndSelect('campaign.brand', 'brand')
        .where('app.influencerId = :influencerId', { influencerId })
        .orderBy('app.createdAt', 'DESC')
        .take(limit)
        .skip(offset)
        .getManyAndCount();
    const shaped = items.map((app) => ({
        id: app.id,
        status: app.status,
        coverLetter: app.coverLetter,
        proposedContent: app.proposedContent,
        deliverables: app.deliverables,
        timeline: app.timeline,
        socialLinks: app.socialLinks,
        createdAt: app.createdAt,
        campaign: {
            id: app.campaign.id,
            title: app.campaign.title,
            status: app.campaign.status,
            brand: {
                brandName: app.campaign.brand.brandName,
                logoUrl: app.campaign.brand.logoUrl,
            },
        },
    }));
    return { items: shaped, total };
}
//# sourceMappingURL=campaign.js.map