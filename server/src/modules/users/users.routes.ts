import { Router } from 'express';
import { UsersController } from './users.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';

const router = Router();

// Student Profile Endpoints (protected)
router.get('/profile', authenticate, UsersController.getProfile);
router.patch('/profile', authenticate, UsersController.updateProfile);
router.post('/change-password', authenticate, UsersController.changePassword);

// Administrator Endpoints (protected & restricted to ADMIN)
router.get('/', authenticate, authorize('ADMIN'), UsersController.getAllUsers);
router.patch('/:id/status', authenticate, authorize('ADMIN'), UsersController.updateUserStatus);

export const userRoutes = router;
