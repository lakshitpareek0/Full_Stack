import { Router } from 'express';
import { healthRoutes } from '../modules/health/health.routes.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { userRoutes } from '../modules/users/users.routes.js';

const router = Router();

// Mount Health Check Routes
router.use('/health', healthRoutes);

// Mount Authentication Routes
router.use('/auth', authRoutes);

// Mount Users Routes
router.use('/users', userRoutes);

export const apiRouter = router;
