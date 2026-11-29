import { Router } from 'express';
import { AdminAnalyticsController } from './admin.analytics.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/analytics', AdminAnalyticsController.getSummary);

export default router;
