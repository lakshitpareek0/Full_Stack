import { Router } from 'express';
import { ListingController } from './listing.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// Public Browse Endpoints
router.get('/', ListingController.getAll);
router.get('/my', authenticate, ListingController.getMyListings);
router.get('/:id', ListingController.getById);

// Protected Operations
router.post('/', authenticate, ListingController.create);
router.patch('/:id', authenticate, ListingController.update);
router.delete('/:id', authenticate, ListingController.delete);
router.patch('/:id/status', authenticate, ListingController.updateStatus);

export const listingRoutes = router;
