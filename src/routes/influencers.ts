import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { listInfluencers, getInfluencerById, getInfluencerByUserId, updateMyProfile } from '../services/influencer';
import { Platform, PLATFORM_MAP, UserType } from '../types/enums';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const search = (req.query.search as string) || '';
    const niche = (req.query.niche as string) || '';
    const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
    const offset = req.query.offset != null ? Number(req.query.offset) : undefined;
    const result = await listInfluencers({ search: search || undefined, niche: niche || undefined, limit, offset });
    res.json({ success: true, data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to list influencers';
    res.status(500).json({ success: false, message: msg });
  }
});

const VALID_PLATFORMS = new Set<string>(Object.values(Platform));
// 1–3 digits before decimal, up to 2 decimal places, non-negative
const ENGAGEMENT_RE = /^\d{1,3}(\.\d{1,2})?$/;

router.get('/me', authenticate, requireRole(UserType.INFLUENCER), async (req, res) => {
  try {
    const influencer = await getInfluencerByUserId(req.user!.id);
    if (!influencer) {
      res.status(404).json({ success: false, message: 'Influencer profile not found' });
      return;
    }
    res.json({ success: true, data: influencer });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch profile';
    res.status(500).json({ success: false, message: msg });
  }
});

router.put('/me', authenticate, requireRole(UserType.INFLUENCER), async (req, res) => {
  try {
    const body = req.body as {
      bio?: string | null;
      location?: string | null;
      website?: string | null;
      avatarUrl?: string | null;
      logoUrl?: string | null;
      coverImageUrl?: string | null;
      platforms?: Array<{ platform: string; followers?: string; engagementRate?: string }>;
      niches?: Array<{ niche: string }>;
    };

    // Validate platform enum values and engagementRate format
    if (body.platforms !== undefined) {
      if (!Array.isArray(body.platforms)) {
        res.status(400).json({ success: false, message: 'platforms must be an array' });
        return;
      }
      for (const p of body.platforms) {
        const normalized = (PLATFORM_MAP[p.platform] ?? p.platform?.toLowerCase?.()) as Platform;
        if (!VALID_PLATFORMS.has(normalized)) {
          res.status(400).json({
            success: false,
            message: `Invalid platform: "${p.platform}". Must be one of: ${Array.from(VALID_PLATFORMS).join(', ')}`,
          });
          return;
        }
        p.platform = normalized;
        if (p.engagementRate != null) {
          const rate = p.engagementRate.replace(/%$/, '');
          if (!ENGAGEMENT_RE.test(rate) || parseFloat(rate) > 999.99) {
            res.status(400).json({
              success: false,
              message: `Invalid engagementRate: "${p.engagementRate}". Must be a non-negative number 0.00–999.99.`,
            });
            return;
          }
          // Normalise: strip any trailing % before saving
          p.engagementRate = rate;
        }
      }
    }

    if (body.niches !== undefined && !Array.isArray(body.niches)) {
      res.status(400).json({ success: false, message: 'niches must be an array' });
      return;
    }

    const updated = await updateMyProfile(req.user!.id, {
      ...body,
      platforms: body.platforms as Array<{ platform: Platform; followers?: string; engagementRate?: string }> | undefined,
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update profile';
    if (msg.startsWith('Influencer not found')) {
      res.status(404).json({ success: false, message: msg });
      return;
    }
    res.status(500).json({ success: false, message: msg });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const influencer = await getInfluencerById(req.params.id);
    if (!influencer) {
      res.status(404).json({ success: false, message: 'Influencer not found' });
      return;
    }
    res.json({ success: true, data: influencer });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to get influencer';
    res.status(500).json({ success: false, message: msg });
  }
});

export const influencerRoutes = router;
