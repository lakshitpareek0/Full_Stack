import { Request, Response, NextFunction } from 'express';
import { ClaimService } from './claim.service.js';
import { createClaimSchema, reviewClaimSchema } from './claim.validation.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class ClaimController {
  public static async submit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = createClaimSchema.parse(req.body);
      const claim = await ClaimService.submitClaim(req.user!._id.toString(), validatedData);
      sendSuccess(res, { claim }, 'Ownership claim submitted successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  public static async getListingClaims(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const listingId = Array.isArray(req.params.listingId) ? req.params.listingId[0] : req.params.listingId;
      const claims = await ClaimService.getListingClaims(
        listingId,
        req.user!._id.toString(),
        req.user!.role,
      );
      sendSuccess(res, { claims }, 'Listing claims retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async getIncoming(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user!;
      const claims = await ClaimService.getIncomingClaims(user._id.toString(), user.role);
      sendSuccess(res, { claims }, 'Incoming ownership claims retrieved');
    } catch (error) {
      next(error);
    }
  }

  public static async getMyClaims(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const claims = await ClaimService.getMyClaims(req.user!._id.toString());
      sendSuccess(res, { claims }, 'Your claims retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const claimId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const claim = await ClaimService.getClaimById(
        claimId,
        req.user!._id.toString(),
        req.user!.role,
      );
      sendSuccess(res, { claim }, 'Claim details retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async review(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const claimId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const validatedData = reviewClaimSchema.parse(req.body);
      const claim = await ClaimService.reviewClaim(
        claimId,
        req.user!._id.toString(),
        req.user!.role,
        validatedData,
      );
      sendSuccess(res, { claim }, `Claim marked as ${validatedData.status}`);
    } catch (error) {
      next(error);
    }
  }
}
