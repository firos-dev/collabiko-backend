"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.authenticate = exports.routes = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
Object.defineProperty(exports, "authenticate", { enumerable: true, get: function () { return auth_1.authenticate; } });
Object.defineProperty(exports, "requireRole", { enumerable: true, get: function () { return auth_1.requireRole; } });
const enums_1 = require("../types/enums");
const router = (0, express_1.Router)();
exports.routes = router;
router.get('/health', (_req, res) => {
    res.json({ success: true, message: 'Collabiko API is running' });
});
/** Protected: any authenticated user. GET /api/me */
router.get('/me', auth_1.authenticate, (req, res) => {
    res.json({ success: true, user: req.user });
});
/** Protected: admin only. GET /api/admin/dashboard */
router.get('/admin/dashboard', auth_1.authenticate, (0, auth_1.requireRole)(enums_1.UserType.ADMIN), (_req, res) => {
    res.json({ success: true, message: 'Admin dashboard' });
});
//# sourceMappingURL=index.js.map