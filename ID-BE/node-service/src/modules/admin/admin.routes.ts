import { Router } from 'express';
import { AdminController } from './admin.controller';
import { authenticateAdmin } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/role.middleware';

const router = Router();
const adminController = new AdminController();

// All admin routes require authentication
router.use(authenticateAdmin);
router.use(requireAdmin);

router.get('/', (req, res) => adminController.getAll(req, res));
router.get('/:id', (req, res) => adminController.getById(req, res));
router.post('/', (req, res) => adminController.create(req, res));
router.put('/:id', (req, res) => adminController.update(req, res));
router.delete('/:id', (req, res) => adminController.delete(req, res));

export default router;
