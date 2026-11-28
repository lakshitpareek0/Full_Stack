import { Router } from 'express';
import { HealthController } from './health.controller.js';
import { createDistributedRateLimiter } from '../../middleware/distributedRateLimiter.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

router.get('/', HealthController.checkHealth);
router.get('/ping', HealthController.ping);
router.get(
  '/rate-limit-test',
  createDistributedRateLimiter(2, 60, 'health-test'),
  (_req, res) => {
    sendSuccess(res, { passed: true }, 'Rate limit test passed');
  },
);

export const healthRoutes = router;
