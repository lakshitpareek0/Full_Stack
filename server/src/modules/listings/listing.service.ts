import mongoose from 'mongoose';
import { Listing, IListing, ListingStatus } from './listing.model.js';
import { Category } from '../categories/category.model.js';
import { CreateListingInput, UpdateListingInput, QueryListingInput } from './listing.validation.js';
import { AppError } from '../../utils/appError.js';
import { UserRole } from '../users/user.model.js';

export interface PaginatedListings {
  listings: IListing[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export class ListingService {
  /**
   * Validate status state transitions
   */
  public static validateStatusTransition(currentStatus: ListingStatus, newStatus: ListingStatus, userRole: UserRole): void {
    if (currentStatus === newStatus) return;

    if (userRole === 'ADMIN') {
      // Admins can reject any listing or re-activate
      return;
    }

    // Normal student rules
    const allowedTransitions: Record<ListingStatus, ListingStatus[]> = {
      DRAFT: ['ACTIVE'],
      PENDING: ['ACTIVE', 'DRAFT'],
      ACTIVE: ['RESERVED', 'COMPLETED', 'DRAFT'],
      RESERVED: ['ACTIVE', 'COMPLETED'],
      COMPLETED: [], // Terminal state for student
      REJECTED: [], // Terminal state for student
    };

    const allowed = allowedTransitions[currentStatus] || [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(
        `Invalid status transition from '${currentStatus}' to '${newStatus}'.`,
        400,
      );
    }
  }

  public static async createListing(ownerId: string, data: CreateListingInput): Promise<IListing> {
    const category = await Category.findById(data.categoryId);
    if (!category) {
      throw new AppError('The referenced category does not exist.', 404);
    }

    const listing = await Listing.create({
      ...data,
      ownerId: new mongoose.Types.ObjectId(ownerId),
      categoryId: new mongoose.Types.ObjectId(data.categoryId),
    });

    return (await listing.populate([
      { path: 'ownerId', select: 'name email avatar role status' },
      { path: 'categoryId', select: 'name slug' },
    ])) as IListing;
  }

  public static async getListingById(id: string): Promise<IListing> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid listing ID format.', 400);
    }

    const listing = await Listing.findById(id).populate([
      { path: 'ownerId', select: 'name email avatar role status' },
      { path: 'categoryId', select: 'name slug' },
    ]);

    if (!listing) {
      throw new AppError('Listing not found.', 404);
    }

    return listing;
  }

  public static async queryListings(query: QueryListingInput): Promise<PaginatedListings> {
    const filter: Record<string, any> = {};

    // By default, public browse shows ACTIVE listings unless explicit status requested
    if (query.status) {
      filter.status = query.status;
    } else {
      filter.status = 'ACTIVE';
    }

    if (query.type) {
      filter.type = query.type;
    }

    if (query.categoryId) {
      if (mongoose.Types.ObjectId.isValid(query.categoryId)) {
        filter.categoryId = new mongoose.Types.ObjectId(query.categoryId);
      }
    }

    if (query.condition) {
      filter.condition = query.condition;
    }

    // Price filtering
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.price = {};
      if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
      if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
    }

    // Full text search or regex matching
    if (query.search && query.search.trim().length > 0) {
      filter.$text = { $search: query.search };
    }

    // Sort order
    let sort: Record<string, 1 | -1> = { createdAt: -1 };
    if (query.sortBy === 'oldest') {
      sort = { createdAt: 1 };
    } else if (query.sortBy === 'price_asc') {
      sort = { price: 1, createdAt: -1 };
    } else if (query.sortBy === 'price_desc') {
      sort = { price: -1, createdAt: -1 };
    }

    const page = Math.max(1, query.page);
    const limit = Math.max(1, query.limit);
    const skip = (page - 1) * limit;

    const [listings, total] = await Promise.all([
      Listing.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate([
          { path: 'ownerId', select: 'name email avatar role' },
          { path: 'categoryId', select: 'name slug' },
        ]),
      Listing.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      listings,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  public static async updateListing(
    id: string,
    userId: string,
    userRole: UserRole,
    data: UpdateListingInput,
  ): Promise<IListing> {
    const listing = await this.getListingById(id);

    // Ownership check: user can modify ONLY their own listing unless ADMIN
    if (listing.ownerId._id.toString() !== userId && userRole !== 'ADMIN') {
      throw new AppError('You do not have permission to modify this listing.', 403);
    }

    if (data.categoryId) {
      const category = await Category.findById(data.categoryId);
      if (!category) {
        throw new AppError('The referenced category does not exist.', 404);
      }
      listing.categoryId = new mongoose.Types.ObjectId(data.categoryId);
    }

    if (data.title !== undefined) listing.title = data.title;
    if (data.description !== undefined) listing.description = data.description;
    if (data.price !== undefined) listing.price = data.price;
    if (data.type !== undefined) listing.type = data.type;
    if (data.images !== undefined) listing.images = data.images;
    if (data.condition !== undefined) listing.condition = data.condition;
    if (data.location !== undefined) listing.location = data.location;

    await listing.save();
    return listing;
  }

  public static async deleteListing(id: string, userId: string, userRole: UserRole): Promise<void> {
    const listing = await this.getListingById(id);

    // Ownership check: user can delete ONLY their own listing unless ADMIN
    if (listing.ownerId._id.toString() !== userId && userRole !== 'ADMIN') {
      throw new AppError('You do not have permission to delete this listing.', 403);
    }

    await Listing.findByIdAndDelete(id);
  }

  public static async updateStatus(
    id: string,
    userId: string,
    userRole: UserRole,
    newStatus: ListingStatus,
  ): Promise<IListing> {
    const listing = await this.getListingById(id);

    if (listing.ownerId._id.toString() !== userId && userRole !== 'ADMIN') {
      throw new AppError('You do not have permission to update the status of this listing.', 403);
    }

    this.validateStatusTransition(listing.status, newStatus, userRole);

    listing.status = newStatus;
    await listing.save();
    return listing;
  }

  public static async getMyListings(userId: string): Promise<IListing[]> {
    return Listing.find({ ownerId: new mongoose.Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .populate('categoryId', 'name slug');
  }
}
