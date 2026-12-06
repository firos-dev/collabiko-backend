import { AppDataSource } from '../config/database';
import { Campaign } from '../entities/Campaign';
import { CampaignPlatform } from '../entities/CampaignPlatform';
import { CampaignDeliverable } from '../entities/CampaignDeliverable';
import { CampaignContentType } from '../entities/CampaignContentType';
import { CampaignNiche } from '../entities/CampaignNiche';
import { Application } from '../entities/Application';
import { Influencer } from '../entities/Influencer';
import { SavedCampaign } from '../entities/SavedCampaign';
import { Brand } from '../entities/Brand';
import { CampaignStatus, ApplicationStatus, Platform, PLATFORM_MAP, NotificationType } from '../types/enums';
import { Notification } from '../entities/Notification';
import { emitNotification } from './notificationEvents';

const campaignRepo = () => AppDataSource.getRepository(Campaign);
const brandRepo = () => AppDataSource.getRepository(Brand);
const appRepo = () => AppDataSource.getRepository(Application);
const savedRepo = () => AppDataSource.getRepository(SavedCampaign);

export interface CreateCampaignDto {
  title: string;
  description: string;
  niche: string;
  platforms: string[];
  contentType: string;
  startDate: string;
  endDate: string;
  budget: string;
  minFollowers?: string;
  maxFollowers?: string;
  targetAudience?: string;
  requirements?: string;
  deliverables: string[];
  location?: string;
}

export async function createCampaign(brandId: string, dto: CreateCampaignDto): Promise<Campaign> {
  const brand = await brandRepo().findOne({ where: { id: brandId } });
  if (!brand) throw new Error('Brand not found');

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
    status: CampaignStatus.OPEN,
  });
  await campaignRepo().save(campaign);

  for (const p of dto.platforms || []) {
    const platform = PLATFORM_MAP[p] ?? (p as Platform);
    if (Object.values(Platform).includes(platform)) {
      const cp = AppDataSource.getRepository(CampaignPlatform).create({
        campaignId: campaign.id,
        platform,
      });
      await AppDataSource.getRepository(CampaignPlatform).save(cp);
    }
  }
  if (dto.contentType) {
    await AppDataSource.getRepository(CampaignContentType).save({
      campaignId: campaign.id,
      contentType: dto.contentType,
    });
  }
  if (dto.niche) {
    await AppDataSource.getRepository(CampaignNiche).save({
      campaignId: campaign.id,
      niche: dto.niche,
    });
  }
  for (let i = 0; i < (dto.deliverables || []).length; i++) {
    const desc = dto.deliverables[i]?.trim();
    if (desc) {
      await AppDataSource.getRepository(CampaignDeliverable).save({
        campaignId: campaign.id,
        description: desc,
        sortOrder: i,
      });
    }
  }
  return campaign;
}

export interface ListCampaignsQuery {
  search?: string;
  category?: string;
  platform?: string;
  limit?: number;
  offset?: number;
}

export async function listCampaignsForInfluencer(query: ListCampaignsQuery) {
  const qb = campaignRepo()
    .createQueryBuilder('c')
    .leftJoinAndSelect('c.brand', 'brand')
    .leftJoinAndSelect('brand.user', 'user')
    .leftJoinAndSelect('c.platforms', 'platforms')
    .leftJoinAndSelect('c.deliverables', 'deliverables')
    .where('c.status IN (:...statuses)', {
      statuses: [CampaignStatus.OPEN, CampaignStatus.FEATURED, CampaignStatus.CLOSING_SOON],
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
    const mapped = PLATFORM_MAP[rawPlatform] ?? (rawPlatform.toLowerCase() as Platform);
    if (mapped === Platform.X || mapped === Platform.TWITTER) {
      qb.andWhere('platforms.platform IN (:...platList)', { platList: [Platform.X, Platform.TWITTER] });
    } else {
      qb.andWhere('platforms.platform = :platform', { platform: mapped });
    }
  }

  const limit = Math.min(query.limit ?? 50, 100);
  const offset = query.offset ?? 0;
  qb.orderBy('c.createdAt', 'DESC').take(limit).skip(offset);

  const [items, total] = await qb.getManyAndCount();
  return { items, total };
}

export async function getCampaignById(id: string) {
  const campaign = await campaignRepo().findOne({
    where: { id },
    relations: ['brand', 'brand.user', 'platforms', 'deliverables', 'contentTypes', 'niches'],
  });
  if (campaign?.status === CampaignStatus.DELETED) return null;
  return campaign;
}

export async function getCampaignByIdInternal(id: string) {
  return campaignRepo().findOne({
    where: { id },
    relations: ['brand', 'platforms', 'deliverables', 'contentTypes', 'niches'],
  });
}

export interface CreateApplicationDto {
  coverLetter?: string;
  proposedContent?: string;
  deliverables?: string;
  timeline?: string;
  socialLinks?: string;
}

export async function createApplication(
  campaignId: string,
  influencerId: string,
  dto: CreateApplicationDto
): Promise<Application> {
  const qr = AppDataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    const campaign = await qr.manager.findOne(Campaign, {
      where: { id: campaignId },
      relations: ['brand'],
    });
    if (!campaign) throw new Error('Campaign not found');
    if ([CampaignStatus.CLOSED, CampaignStatus.DELETED].includes(campaign.status)) {
      throw new Error('This campaign is no longer accepting applications');
    }

    const existing = await qr.manager.findOne(Application, {
      where: { campaignId, influencerId },
      lock: { mode: 'pessimistic_write' },
    });
    if (existing) throw new Error('You have already applied to this campaign');

    // Load influencer for username
    const influencer = await qr.manager.findOne(Influencer, { where: { id: influencerId } });
    if (!influencer) throw new Error('Influencer not found');

    const app = qr.manager.create(Application, {
      campaignId,
      influencerId,
      coverLetter: dto.coverLetter?.trim() || null,
      proposedContent: dto.proposedContent?.trim() || null,
      deliverables: dto.deliverables?.trim() || null,
      timeline: dto.timeline?.trim() || null,
      socialLinks: dto.socialLinks?.trim() || null,
    });
    await qr.manager.save(Application, app);
    await qr.manager.increment(Campaign, { id: campaignId }, 'applicantsCount', 1);

    // Notify the brand
    let brandNotification: Notification | null = null;
    if (campaign.brand?.userId) {
      brandNotification = await qr.manager.save(
        Notification,
        qr.manager.create(Notification, {
          userId: campaign.brand.userId,
          type: NotificationType.APPLICATION,
          title: 'New Application',
          message: `${influencer.username} applied to your campaign "${campaign.title}".`,
          relatedEntityType: 'application',
          relatedEntityId: app.id,
          readAt: null,
        })
      );
    }

    await qr.commitTransaction();
    if (brandNotification) {
      emitNotification(brandNotification);
    }
    return app;
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }
}

export async function toggleSaveCampaign(influencerId: string, campaignId: string): Promise<{ saved: boolean }> {
  const existing = await savedRepo().findOne({ where: { influencerId, campaignId } });
  if (existing) {
    await savedRepo().remove(existing);
    return { saved: false };
  }
  await savedRepo().save({ influencerId, campaignId });
  return { saved: true };
}

export async function getSavedCampaignIds(influencerId: string): Promise<string[]> {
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
export async function expireApplicationsForCampaign(
  qr: import('typeorm').QueryRunner,
  campaignId: string,
  campaignTitle: string
): Promise<void> {
  const pending = await qr.manager
    .createQueryBuilder(Application, 'app')
    .leftJoinAndSelect('app.influencer', 'influencer')
    .where('app.campaignId = :campaignId', { campaignId })
    .andWhere('app.status = :status', { status: ApplicationStatus.PENDING })
    .getMany();

  if (pending.length === 0) return;

  const ids = pending.map((a) => a.id);
  await qr.manager
    .createQueryBuilder()
    .update(Application)
    .set({ status: ApplicationStatus.EXPIRED })
    .whereInIds(ids)
    .execute();

  const notifications = pending
    .filter((app) => app.influencer != null)
    .map((app) =>
      qr.manager.create(Notification, {
        userId: app.influencer.userId,
        type: NotificationType.APPLICATION,
        title: 'Campaign Closed',
        message: `The campaign '${campaignTitle}' has closed. Your application has expired.`,
        relatedEntityType: 'campaign',
        relatedEntityId: campaignId,
        readAt: null,
      })
    );
  const savedNotifs = await qr.manager.save(Notification, notifications);
  savedNotifs.forEach(emitNotification);
}

export async function listMyCampaigns(
  brandId: string,
  query: { limit?: number; offset?: number }
) {
  const limit = Math.min(query.limit ?? 50, 100);
  const offset = query.offset ?? 0;
  const [items, total] = await campaignRepo()
    .createQueryBuilder('c')
    .leftJoinAndSelect('c.brand', 'brand')
    .leftJoinAndSelect('c.platforms', 'platforms')
    .leftJoinAndSelect('c.deliverables', 'deliverables')
    .where('c.brandId = :brandId', { brandId })
    .andWhere('c.status != :deleted', { deleted: CampaignStatus.DELETED })
    .orderBy('c.createdAt', 'DESC')
    .take(limit)
    .skip(offset)
    .getManyAndCount();
  return { items, total };
}

export interface UpdateCampaignDto {
  title?: string;
  description?: string;
  niche?: string;
  platforms?: string[];
  contentType?: string;
  startDate?: string;
  endDate?: string;
  budget?: string;
  minFollowers?: string;
  maxFollowers?: string;
  targetAudience?: string;
  requirements?: string;
  deliverables?: string[];
  location?: string;
  status?: CampaignStatus;
}

export async function updateCampaign(campaignId: string, dto: UpdateCampaignDto): Promise<Campaign> {
  const qr = AppDataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    const campaign = await qr.manager.findOne(Campaign, { where: { id: campaignId } });
    if (!campaign) throw new Error('Campaign not found');
    if (campaign.status === CampaignStatus.DELETED) throw new Error('Campaign has been deleted');

    if (dto.title !== undefined) campaign.title = dto.title.trim();
    if (dto.description !== undefined) campaign.description = dto.description.trim();
    if (dto.niche !== undefined) {
      campaign.niche = dto.niche || null;
      campaign.category = dto.niche || campaign.category;
    }
    if (dto.budget !== undefined) campaign.budget = dto.budget || null;
    if (dto.location !== undefined) campaign.location = dto.location || null;
    if (dto.targetAudience !== undefined) campaign.targetAudience = dto.targetAudience || null;
    if (dto.requirements !== undefined) campaign.requirements = dto.requirements || null;
    if (dto.minFollowers !== undefined) campaign.minFollowers = dto.minFollowers || null;
    if (dto.maxFollowers !== undefined) campaign.maxFollowers = dto.maxFollowers || null;
    if (dto.startDate !== undefined) campaign.startDate = dto.startDate ? new Date(dto.startDate) : null;
    if (dto.endDate !== undefined) campaign.endDate = dto.endDate ? new Date(dto.endDate) : null;

    const previousStatus = campaign.status;
    if (dto.status !== undefined) campaign.status = dto.status;

    await qr.manager.save(Campaign, campaign);

    if (dto.platforms !== undefined) {
      await qr.manager.delete(CampaignPlatform, { campaignId });
      const seen = new Set<Platform>();
      for (const p of dto.platforms) {
        const platform = PLATFORM_MAP[p] ?? (p as Platform);
        if (Object.values(Platform).includes(platform) && !seen.has(platform)) {
          seen.add(platform);
          await qr.manager.save(CampaignPlatform, qr.manager.create(CampaignPlatform, { campaignId, platform }));
        }
      }
    }

    if (dto.deliverables !== undefined) {
      await qr.manager.delete(CampaignDeliverable, { campaignId });
      for (let i = 0; i < dto.deliverables.length; i++) {
        const desc = dto.deliverables[i]?.trim();
        if (desc) {
          await qr.manager.save(CampaignDeliverable, qr.manager.create(CampaignDeliverable, { campaignId, description: desc, sortOrder: i }));
        }
      }
    }

    if (dto.contentType !== undefined) {
      await qr.manager.delete(CampaignContentType, { campaignId });
      if (dto.contentType) {
        await qr.manager.save(CampaignContentType, qr.manager.create(CampaignContentType, { campaignId, contentType: dto.contentType }));
      }
    }

    if (dto.niche !== undefined) {
      await qr.manager.delete(CampaignNiche, { campaignId });
      if (dto.niche) {
        await qr.manager.save(CampaignNiche, qr.manager.create(CampaignNiche, { campaignId, niche: dto.niche }));
      }
    }

    if (dto.status === CampaignStatus.CLOSED && previousStatus !== CampaignStatus.CLOSED) {
      await expireApplicationsForCampaign(qr, campaignId, campaign.title);
    }

    await qr.commitTransaction();

    return (await campaignRepo().findOne({
      where: { id: campaignId },
      relations: ['platforms'],
    }))!;
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }
}

export async function softDeleteCampaign(campaignId: string): Promise<void> {
  const qr = AppDataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    const campaign = await qr.manager.findOne(Campaign, { where: { id: campaignId } });
    if (!campaign) throw new Error('Campaign not found');
    if (campaign.status === CampaignStatus.DELETED) throw new Error('Campaign is already deleted');

    campaign.status = CampaignStatus.DELETED;
    campaign.deletedAt = new Date();
    campaign.applicantsCount = 0;
    await qr.manager.save(Campaign, campaign);

    await expireApplicationsForCampaign(qr, campaignId, campaign.title);

    await qr.commitTransaction();
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }
}

export async function listApplicationsForCampaign(
  campaignId: string,
  query: { limit?: number; offset?: number }
) {
  const limit = Math.min(query.limit ?? 50, 100);
  const offset = query.offset ?? 0;
  const appRepo = AppDataSource.getRepository(Application);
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

export async function updateApplicationStatus(
  campaignId: string,
  appId: string,
  newStatus: ApplicationStatus.ACCEPTED | ApplicationStatus.REJECTED
): Promise<{ id: string; status: ApplicationStatus; campaignId: string; influencerId: string; createdAt: Date }> {
  const qr = AppDataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  try {
    const app = await qr.manager.findOne(Application, {
      where: { id: appId },
      relations: ['influencer', 'campaign'],
    });
    if (!app || app.campaignId !== campaignId) throw new Error('Application not found');
    if (app.status !== ApplicationStatus.PENDING) {
      throw new Error('Only pending applications can be accepted or rejected');
    }

    app.status = newStatus;
    await qr.manager.save(Application, app);

    let influencerNotification: Notification | null = null;
    if (app.influencer) {
      const isAccepted = newStatus === ApplicationStatus.ACCEPTED;
      influencerNotification = await qr.manager.save(
        Notification,
        qr.manager.create(Notification, {
          userId: app.influencer.userId,
          type: NotificationType.APPLICATION,
          title: isAccepted ? 'Application Accepted' : 'Application Update',
          message: isAccepted
            ? `Congratulations! Your application for "${app.campaign?.title || 'the campaign'}" has been accepted.`
            : `Your application for "${app.campaign?.title || 'the campaign'}" was not selected.`,
          relatedEntityType: 'application',
          relatedEntityId: app.id,
          readAt: null,
        })
      );
    }

    await qr.commitTransaction();
    if (influencerNotification) {
      emitNotification(influencerNotification);
    }

    // Return a shaped response instead of the raw entity
    return {
      id: app.id,
      status: app.status,
      campaignId: app.campaignId,
      influencerId: app.influencerId,
      createdAt: app.createdAt,
    };
  } catch (err) {
    await qr.rollbackTransaction();
    throw err;
  } finally {
    await qr.release();
  }
}

export async function listMyApplications(
  influencerId: string,
  query: { limit?: number; offset?: number }
) {
  const limit = Math.min(query.limit ?? 50, 100);
  const offset = query.offset ?? 0;
  const appRepo = AppDataSource.getRepository(Application);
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
      description: app.campaign.description,
      budget: app.campaign.budget,
      category: app.campaign.category,
      brand: {
        brandName: app.campaign.brand.brandName,
        logoUrl: app.campaign.brand.logoUrl,
      },
    },
  }));

  return { items: shaped, total };
}
