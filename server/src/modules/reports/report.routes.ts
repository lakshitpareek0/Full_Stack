import { Router } from 'express';
import { ReportController } from './report.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';

const router = Router();

// Authenticated students can submit reports
router.post('/', authenticate, ReportController.submitReport);

// Only administrators can review and resolve reports
router.get('/', authenticate, authorize('ADMIN'), ReportController.getReports);
router.patch('/:id/resolve', authenticate, authorize('ADMIN'), ReportController.resolveReport);

export default router;
