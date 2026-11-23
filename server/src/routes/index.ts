import { Router } from 'express';
import { healthRoutes } from '../modules/health/health.routes.js';

const router = Router();

// Mount Health Check Routes
router.use('/health', healthRoutes);

export const apiRouter = router;
