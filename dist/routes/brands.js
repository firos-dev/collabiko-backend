"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.brandRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const brand_1 = require("../services/brand");
const enums_1 = require("../types/enums");
const router = (0, express_1.Router)();
router.get('/me', auth_1.authenticate, (0, auth_1.requireRole)(enums_1.UserType.BRAND), async (req, res) => {
    try {
        const brand = await (0, brand_1.getBrandByUserId)(req.user.id);
        if (!brand) {
            res.status(404).json({ success: false, message: 'Brand profile not found' });
            return;
        }
        res.json({ success: true, data: brand });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to fetch brand profile';
        res.status(500).json({ success: false, message: msg });
    }
});
router.put('/me', auth_1.authenticate, (0, auth_1.requireRole)(enums_1.UserType.BRAND), async (req, res) => {
    try {
        const body = req.body;
        if (body.brandName !== undefined && typeof body.brandName === 'string' && !body.brandName.trim()) {
            res.status(400).json({ success: false, message: 'brandName cannot be empty' });
            return;
        }
        const updated = await (0, brand_1.updateMyBrandProfile)(req.user.id, body);
        res.json({ success: true, data: updated });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update brand profile';
        if (msg.startsWith('Brand not found')) {
            res.status(404).json({ success: false, message: msg });
            return;
        }
        res.status(500).json({ success: false, message: msg });
    }
});
exports.brandRoutes = router;
//# sourceMappingURL=brands.js.map