import { Router } from 'express';
import { IsString, IsOptional, IsArray, MinLength, IsIn } from 'class-validator';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppDataSource } from '../config/database';
import { Brand } from '../entities/Brand';
import { Influencer } from '../entities/Influencer';
import { CampaignStatus, ApplicationStatus } from '../types/enums';
import {
  createCampaign,
  listCampaignsForInfluencer,
  getCampaignById,
  getCampaignByIdInternal,
  createApplication,
  toggleSaveCampaign,
  getSavedCampaignIds,
  listMyCampaigns,
  updateCampaign,
  UpdateCampaignDto,
  softDeleteCampaign,
  listApplicationsForCampaign,
  updateApplicationStatus,
  listMyApplications,
} from '../services/campaign';

const router = Router();
const brandRepo = () => AppDataSource.getRepository(Brand);

function parsePagination(query: Record<string, unknown>) {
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
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const platform = (req.query.platform as string) || '';
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>);
    const result = await listCampaignsForInfluencer({
      search: search || undefined,
      category: category || undefined,
      platform: platform || undefined,
      limit,
      offset,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('[campaigns GET /] Full error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to list campaigns';
    res.status(500).json({ success: false, message: msg });
  }
});

/** List brand's own campaigns - must be before /:id */
router.get('/mine', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'brand') {
      res.status(403).json({ success: false, message: 'Only brands can access this' });
      return;
    }
    const brand = await brandRepo().findOne({ where: { userId: user.id } });
    if (!brand) {
      res.status(403).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>);
    const result = await listMyCampaigns(brand.id, { limit, offset });
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('[campaigns GET /mine] Full error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to list campaigns';
    res.status(500).json({ success: false, message: msg });
  }
});

/** List influencer's own submitted applications - must be before /:id */
router.get('/my-applications', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'influencer') {
      res.status(403).json({ success: false, message: 'Only influencers can access this' });
      return;
    }
    const influencer = await AppDataSource.getRepository(Influencer).findOne({
      where: { userId: user.id },
    });
    if (!influencer) {
      res.status(403).json({ success: false, message: 'Influencer profile not found' });
      return;
    }
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>);
    const result = await listMyApplications(influencer.id, { limit, offset });
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('[campaigns GET /my-applications] Full error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to list applications';
    res.status(500).json({ success: false, message: msg });
  }
});

/** Get saved campaign IDs (influencer) - must be before /:id */
router.get('/saved/ids', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'influencer') {
      res.json({ success: true, data: [] });
      return;
    }
    const influencer = await AppDataSource.getRepository(Influencer).findOne({
      where: { userId: user.id },
    });
    if (!influencer) {
      res.json({ success: true, data: [] });
      return;
    }
    const ids = await getSavedCampaignIds(influencer.id);
    res.json({ success: true, data: ids });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to get saved campaigns';
    res.status(500).json({ success: false, message: msg });
  }
});

/** Get single campaign */
router.get('/:id', async (req, res) => {
  try {
    const campaign = await getCampaignById(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    res.json({ success: true, data: campaign });
  } catch (err) {
    console.error('[campaigns GET /:id] Full error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to get campaign';
    res.status(500).json({ success: false, message: msg });
  }
});

/** Create campaign (brand only) */
class CreateCampaignDto {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsString()
  @MinLength(1)
  description!: string;

  @IsString()
  niche!: string;

  @IsArray()
  @IsString({ each: true })
  platforms!: string[];

  @IsString()
  contentType!: string;

  @IsString()
  startDate!: string;

  @IsString()
  endDate!: string;

  @IsString()
  budget!: string;

  @IsOptional()
  @IsString()
  minFollowers?: string;

  @IsOptional()
  @IsString()
  maxFollowers?: string;

  @IsOptional()
  @IsString()
  targetAudience?: string;

  @IsOptional()
  @IsString()
  requirements?: string;

  @IsArray()
  @IsString({ each: true })
  deliverables!: string[];

  @IsOptional()
  @IsString()
  location?: string;
}

router.post('/', authenticate, validateBody(CreateCampaignDto), async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'brand') {
      res.status(403).json({ success: false, message: 'Only brands can create campaigns' });
      return;
    }
    const brand = await brandRepo().findOne({ where: { userId: user.id } });
    if (!brand) {
      res.status(403).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    const campaign = await createCampaign(brand.id, req.body as import('../services/campaign').CreateCampaignDto);
    res.status(201).json({ success: true, data: campaign });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create campaign';
    res.status(400).json({ success: false, message: msg });
  }
});

/** DTO for PATCH /campaigns/:id */
class UpdateCampaignBodyDto {
  @IsOptional() @IsString() @MinLength(1) title?: string;
  @IsOptional() @IsString() @MinLength(1) description?: string;
  @IsOptional() @IsString() niche?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) platforms?: string[];
  @IsOptional() @IsString() contentType?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsString() budget?: string;
  @IsOptional() @IsString() minFollowers?: string;
  @IsOptional() @IsString() maxFollowers?: string;
  @IsOptional() @IsString() targetAudience?: string;
  @IsOptional() @IsString() requirements?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) deliverables?: string[];
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsIn(['open', 'closing-soon', 'featured', 'closed']) status?: string;
}

/** Edit campaign (brand only) */
router.patch('/:id', authenticate, validateBody(UpdateCampaignBodyDto), async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'brand') {
      res.status(403).json({ success: false, message: 'Only brands can edit campaigns' });
      return;
    }
    const brand = await brandRepo().findOne({ where: { userId: user.id } });
    if (!brand) {
      res.status(403).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    const campaign = await getCampaignByIdInternal(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    if (campaign.brandId !== brand.id) {
      res.status(403).json({ success: false, message: 'You do not own this campaign' });
      return;
    }
    if (campaign.status === CampaignStatus.DELETED) {
      res.status(400).json({ success: false, message: 'Campaign has been deleted' });
      return;
    }
    const body = req.body as UpdateCampaignBodyDto;
    if (body.status === 'deleted') {
      res.status(400).json({ success: false, message: 'Use DELETE /campaigns/:id to delete a campaign' });
      return;
    }
    const dto: UpdateCampaignDto = {
      ...body,
      status: body.status as CampaignStatus | undefined,
    };
    const updated = await updateCampaign(req.params.id, dto);
    res.json({ success: true, data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update campaign';
    const isNotFound = msg.includes('not found');
    res.status(isNotFound ? 404 : 400).json({ success: false, message: msg });
  }
});

/** Soft-delete campaign (brand only) */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'brand') {
      res.status(403).json({ success: false, message: 'Only brands can delete campaigns' });
      return;
    }
    const brand = await brandRepo().findOne({ where: { userId: user.id } });
    if (!brand) {
      res.status(403).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    const campaign = await getCampaignByIdInternal(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    if (campaign.brandId !== brand.id) {
      res.status(403).json({ success: false, message: 'You do not own this campaign' });
      return;
    }
    if (campaign.status === CampaignStatus.DELETED) {
      res.status(400).json({ success: false, message: 'Campaign is already deleted' });
      return;
    }
    await softDeleteCampaign(req.params.id);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete campaign';
    res.status(400).json({ success: false, message: msg });
  }
});

/** List applications for a campaign (brand only) */
router.get('/:id/applications', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'brand') {
      res.status(403).json({ success: false, message: 'Only brands can view applications' });
      return;
    }
    const brand = await brandRepo().findOne({ where: { userId: user.id } });
    if (!brand) {
      res.status(403).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    const campaign = await getCampaignByIdInternal(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    if (campaign.brandId !== brand.id) {
      res.status(403).json({ success: false, message: 'You do not own this campaign' });
      return;
    }
    if (campaign.status === CampaignStatus.DELETED) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>);
    const result = await listApplicationsForCampaign(req.params.id, { limit, offset });
    res.json({ success: true, data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to list applications';
    res.status(500).json({ success: false, message: msg });
  }
});

/** DTO for PATCH /:id/applications/:appId */
class UpdateApplicationStatusDto {
  @IsIn(['accepted', 'rejected'])
  status!: string;
}

/** Accept or reject an application (brand only) */
router.patch('/:id/applications/:appId', authenticate, validateBody(UpdateApplicationStatusDto), async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'brand') {
      res.status(403).json({ success: false, message: 'Only brands can update application status' });
      return;
    }
    const brand = await brandRepo().findOne({ where: { userId: user.id } });
    if (!brand) {
      res.status(403).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    const campaign = await getCampaignByIdInternal(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    if (campaign.brandId !== brand.id) {
      res.status(403).json({ success: false, message: 'You do not own this campaign' });
      return;
    }
    if (campaign.status === CampaignStatus.DELETED) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    const newStatus = req.body.status === 'accepted'
      ? ApplicationStatus.ACCEPTED
      : ApplicationStatus.REJECTED;
    const app = await updateApplicationStatus(req.params.id, req.params.appId, newStatus);
    res.json({ success: true, data: app });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update application';
    const isNotFound = msg.includes('not found');
    res.status(isNotFound ? 404 : 400).json({ success: false, message: msg });
  }
});

/** Apply to campaign (influencer) */
class CreateApplicationDto {
  @IsOptional()
  @IsString()
  coverLetter?: string;

  @IsOptional()
  @IsString()
  proposedContent?: string;

  @IsOptional()
  @IsString()
  deliverables?: string;

  @IsOptional()
  @IsString()
  timeline?: string;

  @IsOptional()
  @IsString()
  socialLinks?: string;
}

router.post('/:id/applications', authenticate, validateBody(CreateApplicationDto), async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'influencer') {
      res.status(403).json({ success: false, message: 'Only influencers can apply' });
      return;
    }
    const influencer = await AppDataSource.getRepository(Influencer).findOne({
      where: { userId: user.id },
    });
    if (!influencer) {
      res.status(403).json({ success: false, message: 'Influencer profile not found' });
      return;
    }
    const campaignCheck = await getCampaignByIdInternal(req.params.id);
    if (!campaignCheck) {
      res.status(404).json({ success: false, message: 'Campaign not found' });
      return;
    }
    if ([CampaignStatus.CLOSED, CampaignStatus.DELETED].includes(campaignCheck.status)) {
      res.status(400).json({ success: false, message: 'This campaign is no longer accepting applications' });
      return;
    }
    const app = await createApplication(req.params.id, influencer.id, req.body as import('../services/campaign').CreateApplicationDto);
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to submit application';
    res.status(400).json({ success: false, message: msg });
  }
});

/** Save / unsave campaign (influencer) */
router.post('/:id/save', authenticate, async (req, res) => {
  try {
    const user = req.user!;
    if (user.userType !== 'influencer') {
      res.status(403).json({ success: false, message: 'Only influencers can save campaigns' });
      return;
    }
    const influencer = await AppDataSource.getRepository(Influencer).findOne({
      where: { userId: user.id },
    });
    if (!influencer) {
      res.status(403).json({ success: false, message: 'Influencer profile not found' });
      return;
    }
    const result = await toggleSaveCampaign(influencer.id, req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update save status';
    res.status(400).json({ success: false, message: msg });
  }
});

export const campaignRoutes = router;
