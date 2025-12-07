import { Router } from 'express';
import { PricingController } from './pricing.controller';
import { authenticateAdmin } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/role.middleware';

const router = Router();
const pricingController = new PricingController();

// All pricing routes require authentication
router.use(authenticateAdmin);
router.use(requireAdmin);

router.get('/', (req, res) => pricingController.getAll(req, res));
router.get('/:id', (req, res) => pricingController.getById(req, res));
router.post('/', (req, res) => pricingController.create(req, res));
router.put('/:id', (req, res) => pricingController.update(req, res));
router.delete('/:id', (req, res) => pricingController.delete(req, res));

export default router;
