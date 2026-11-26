import { Router } from 'express';
import { healthRoutes } from '../modules/health/health.routes.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { userRoutes } from '../modules/users/users.routes.js';
import { categoryRoutes } from '../modules/categories/category.routes.js';
import { listingRoutes } from '../modules/listings/listing.routes.js';
import { uploadRoutes } from '../modules/upload/upload.routes.js';

const router = Router();

// Mount Health Check Routes
router.use('/health', healthRoutes);

// Mount Authentication Routes
router.use('/auth', authRoutes);

// Mount Users Routes
router.use('/users', userRoutes);

// Mount Categories Routes
router.use('/categories', categoryRoutes);

// Mount Listings Routes
router.use('/listings', listingRoutes);

// Mount Upload Routes
router.use('/upload', uploadRoutes);

export const apiRouter = router;
