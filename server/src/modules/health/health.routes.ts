import { Router } from 'express';
import { HealthController } from './health.controller.js';

const router = Router();

router.get('/', HealthController.checkHealth);
router.get('/ping', HealthController.ping);

export const healthRoutes = router;
