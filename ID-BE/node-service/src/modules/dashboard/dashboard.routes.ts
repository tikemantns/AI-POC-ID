import { Router } from 'express';
import { DashboardController } from './dashboard.controller';
import { authenticateAdmin } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/role.middleware';

const router = Router();
const dashboardController = new DashboardController();

// All dashboard routes require authentication
router.use(authenticateAdmin);
router.use(requireAdmin);

router.get('/stats', (req, res) => dashboardController.getStats(req, res));

export default router;
