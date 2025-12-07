import { Router } from 'express';
import { ApartmentController } from './apartments.controller';
import { authenticateAdmin } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/role.middleware';

const router = Router();
const apartmentController = new ApartmentController();

// All apartment routes require authentication
router.use(authenticateAdmin);
router.use(requireAdmin);

// Auto Add Apartment Routes (AI-powered) - MUST be before /:id routes
router.post('/auto-add', (req, res) => apartmentController.autoAddApartment(req, res));
router.get('/auto-add/status/:jobId', (req, res) => apartmentController.getAutoAddStatus(req, res));
router.post('/auto-add/save/:jobId', (req, res) => apartmentController.saveAutoAddResult(req, res));

// Base routes
router.get('/', (req, res) => apartmentController.getAll(req, res));
router.post('/', (req, res) => apartmentController.create(req, res));

// Routes with :id parameter - MUST be after specific routes like /auto-add
router.get('/:id', (req, res) => apartmentController.getById(req, res));
router.put('/:id', (req, res) => apartmentController.update(req, res));
router.delete('/:id', (req, res) => apartmentController.delete(req, res));

// Floor Plan Routes
router.get('/:id/floor-plans', (req, res) => apartmentController.getFloorPlans(req, res));
router.get('/:id/floor-plan', (req, res) => apartmentController.getFloorPlan(req, res));
router.post('/:id/floor-plans', (req, res) => apartmentController.uploadFloorPlan(req, res));
router.delete('/:id/floor-plans/:floorPlanId', (req, res) => apartmentController.deleteFloorPlan(req, res));

export default router;
