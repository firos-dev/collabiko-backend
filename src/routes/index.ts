import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { UserType } from '../types/enums';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Collabiko API is running' });
});

/** Protected: any authenticated user. GET /api/me */
router.get('/me', authenticate, (req, res) => {
  res.json({ success: true, user: req.user });
});

/** Protected: admin only. GET /api/admin/dashboard */
router.get('/admin/dashboard', authenticate, requireRole(UserType.ADMIN), (_req, res) => {
  res.json({ success: true, message: 'Admin dashboard' });
});

export { router as routes };
export { authenticate, requireRole };
