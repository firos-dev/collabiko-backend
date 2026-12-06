"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.influencerRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const influencer_1 = require("../services/influencer");
const enums_1 = require("../types/enums");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const search = req.query.search || '';
        const niche = req.query.niche || '';
        const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
        const offset = req.query.offset != null ? Number(req.query.offset) : undefined;
        const result = await (0, influencer_1.listInfluencers)({ search: search || undefined, niche: niche || undefined, limit, offset });
        res.json({ success: true, data: result });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to list influencers';
        res.status(500).json({ success: false, message: msg });
    }
});
const VALID_PLATFORMS = new Set(Object.values(enums_1.Platform));
// 1–3 digits before decimal, up to 2 decimal places, non-negative
const ENGAGEMENT_RE = /^\d{1,3}(\.\d{1,2})?$/;
router.get('/me', auth_1.authenticate, (0, auth_1.requireRole)(enums_1.UserType.INFLUENCER), async (req, res) => {
    try {
        const influencer = await (0, influencer_1.getInfluencerByUserId)(req.user.id);
        if (!influencer) {
            res.status(404).json({ success: false, message: 'Influencer profile not found' });
            return;
        }
        res.json({ success: true, data: influencer });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to fetch profile';
        res.status(500).json({ success: false, message: msg });
    }
});
router.put('/me', auth_1.authenticate, (0, auth_1.requireRole)(enums_1.UserType.INFLUENCER), async (req, res) => {
    try {
        const body = req.body;
        // Validate platform enum values and engagementRate format
        if (body.platforms !== undefined) {
            if (!Array.isArray(body.platforms)) {
                res.status(400).json({ success: false, message: 'platforms must be an array' });
                return;
            }
            for (const p of body.platforms) {
                const normalized = (enums_1.PLATFORM_MAP[p.platform] ?? p.platform?.toLowerCase?.());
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
        const updated = await (0, influencer_1.updateMyProfile)(req.user.id, {
            ...body,
            platforms: body.platforms,
        });
        res.json({ success: true, data: updated });
    }
    catch (err) {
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
        const influencer = await (0, influencer_1.getInfluencerById)(req.params.id);
        if (!influencer) {
            res.status(404).json({ success: false, message: 'Influencer not found' });
            return;
        }
        res.json({ success: true, data: influencer });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to get influencer';
        res.status(500).json({ success: false, message: msg });
    }
});
exports.influencerRoutes = router;
//# sourceMappingURL=influencers.js.map