import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { getBrandByUserId, updateMyBrandProfile } from '../services/brand';
import { UserType } from '../types/enums';

const router = Router();

router.get('/me', authenticate, requireRole(UserType.BRAND), async (req, res) => {
  try {
    const brand = await getBrandByUserId(req.user!.id);
    if (!brand) {
      res.status(404).json({ success: false, message: 'Brand profile not found' });
      return;
    }
    res.json({ success: true, data: brand });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch brand profile';
    res.status(500).json({ success: false, message: msg });
  }
});

router.put('/me', authenticate, requireRole(UserType.BRAND), async (req, res) => {
  try {
    const body = req.body as {
      brandName?: string;
      bio?: string | null;
      website?: string | null;
      industry?: string | null;
      logoUrl?: string | null;
    };

    if (body.brandName !== undefined && typeof body.brandName === 'string' && !body.brandName.trim()) {
      res.status(400).json({ success: false, message: 'brandName cannot be empty' });
      return;
    }

    const updated = await updateMyBrandProfile(req.user!.id, body);
    res.json({ success: true, data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update brand profile';
    if (msg.startsWith('Brand not found')) {
      res.status(404).json({ success: false, message: msg });
      return;
    }
    res.status(500).json({ success: false, message: msg });
  }
});

export const brandRoutes = router;
