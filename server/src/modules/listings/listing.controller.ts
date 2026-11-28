import { Request, Response, NextFunction } from 'express';
import { ListingService } from './listing.service.js';
import {
  createListingSchema,
  updateListingSchema,
  updateListingStatusSchema,
  queryListingSchema,
} from './listing.validation.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { cacheService } from '../../config/redis.js';

export class ListingController {
  public static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = createListingSchema.parse(req.body);
      const listing = await ListingService.createListing(req.user!._id.toString(), validatedData);
      await cacheService.delPrefix('listings:');
      sendSuccess(res, { listing }, 'Listing created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  public static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = queryListingSchema.parse(req.query);
      const cacheKey = `listings:query:${JSON.stringify(queryParams)}`;
      const cached = await cacheService.get<any>(cacheKey);

      if (cached) {
        sendSuccess(res, cached, 'Listings retrieved successfully (cached)', 200, { cached: true });
        return;
      }

      const result = await ListingService.queryListings(queryParams);
      await cacheService.set(cacheKey, result, 60);
      sendSuccess(res, result, 'Listings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const listing = await ListingService.getListingById(targetId);
      sendSuccess(res, { listing }, 'Listing details retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const validatedData = updateListingSchema.parse(req.body);
      const listing = await ListingService.updateListing(
        targetId,
        req.user!._id.toString(),
        req.user!.role,
        validatedData,
      );
      await cacheService.delPrefix('listings:');
      sendSuccess(res, { listing }, 'Listing updated successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      await ListingService.deleteListing(targetId, req.user!._id.toString(), req.user!.role);
      await cacheService.delPrefix('listings:');
      sendSuccess(res, null, 'Listing deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status } = updateListingStatusSchema.parse(req.body);
      const listing = await ListingService.updateStatus(
        targetId,
        req.user!._id.toString(),
        req.user!.role,
        status,
      );
      await cacheService.delPrefix('listings:');
      sendSuccess(res, { listing }, `Listing status updated to ${status}`);
    } catch (error) {
      next(error);
    }
  }

  public static async getMyListings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const listings = await ListingService.getMyListings(req.user!._id.toString());
      sendSuccess(res, { listings }, 'User listings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}
