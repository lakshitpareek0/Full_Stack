import { Router } from 'express';
import { healthRoutes } from '../modules/health/health.routes.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { userRoutes } from '../modules/users/users.routes.js';
import { categoryRoutes } from '../modules/categories/category.routes.js';
import { listingRoutes } from '../modules/listings/listing.routes.js';
import { uploadRoutes } from '../modules/upload/upload.routes.js';
import { claimRoutes } from '../modules/claims/claim.routes.js';
import { notificationRoutes } from '../modules/notifications/notification.routes.js';
import chatRoutes from '../modules/chat/chat.routes.js';
import reportRoutes from '../modules/reports/report.routes.js';
import adminAnalyticsRoutes from '../modules/admin/admin.analytics.routes.js';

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

// Mount Claims Routes
router.use('/claims', claimRoutes);

// Mount Notifications Routes
router.use('/notifications', notificationRoutes);

// Mount Real-Time Chat Routes
router.use('/chat', chatRoutes);

// Mount Reports Routes
router.use('/reports', reportRoutes);

// Mount Admin Management & Analytics Routes
router.use('/admin', adminAnalyticsRoutes);

export const apiRouter = router;
