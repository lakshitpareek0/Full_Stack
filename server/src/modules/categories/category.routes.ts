import { Router } from 'express';
import { CategoryController } from './category.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';

const router = Router();

router.get('/', CategoryController.getAll);
router.get('/:id', CategoryController.getById);
router.post('/', authenticate, authorize('ADMIN'), CategoryController.create);

export const categoryRoutes = router;
