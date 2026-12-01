import { Router } from 'express';
import { ClaimController } from './claim.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// Protected Claim endpoints
router.post('/', authenticate, ClaimController.submit);
router.get('/incoming', authenticate, ClaimController.getIncoming);
router.get('/my', authenticate, ClaimController.getMyClaims);
router.get('/listing/:listingId', authenticate, ClaimController.getListingClaims);
router.get('/:id', authenticate, ClaimController.getById);
router.patch('/:id/review', authenticate, ClaimController.review);

export const claimRoutes = router;
