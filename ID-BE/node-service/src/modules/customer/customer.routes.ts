import { Router } from 'express';
import { CustomerController } from './customer.controller';
import { authenticateUser } from '../../middleware/auth.middleware';

const router = Router();
const controller = new CustomerController();

// Public routes
router.post('/send-otp', (req, res) => controller.sendOtp(req, res));
router.post('/verify-otp', (req, res) => controller.verifyOtp(req, res));

// Protected routes
router.get('/profile', authenticateUser, (req, res) => controller.getProfile(req, res));
router.put('/profile', authenticateUser, (req, res) => controller.updateProfile(req, res));

export default router;
