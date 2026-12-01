import mongoose from 'mongoose';
import { Claim, IClaim } from './claim.model.js';
import { Listing } from '../listings/listing.model.js';
import { CreateClaimInput, ReviewClaimInput } from './claim.validation.js';
import { NotificationService } from '../notifications/notification.service.js';
import { AppError } from '../../utils/appError.js';
import { UserRole } from '../users/user.model.js';

export class ClaimService {
  public static async submitClaim(claimantId: string, data: CreateClaimInput): Promise<IClaim> {
    const listing = await Listing.findById(data.listingId);
    if (!listing) {
      throw new AppError('The referenced lost/found item listing does not exist.', 404);
    }

    if (listing.status !== 'ACTIVE') {
      throw new AppError('Claims cannot be submitted on an inactive or already resolved listing.', 400);
    }

    // Owner cannot claim their own item
    if (listing.ownerId.toString() === claimantId) {
      throw new AppError('You cannot submit an ownership claim on your own listing.', 400);
    }

    // Check if user already has a pending claim on this listing
    const existingPending = await Claim.findOne({
      listingId: new mongoose.Types.ObjectId(data.listingId),
      claimantId: new mongoose.Types.ObjectId(claimantId),
      status: 'PENDING',
    });

    if (existingPending) {
      throw new AppError('You already have a pending claim submitted for this item.', 409);
    }

    const claim = await Claim.create({
      listingId: new mongoose.Types.ObjectId(data.listingId),
      claimantId: new mongoose.Types.ObjectId(claimantId),
      description: data.description,
      evidence: data.evidence || [],
      status: 'PENDING',
    });

    // Notify listing owner of the incoming claim
    await NotificationService.createNotification({
      userId: listing.ownerId,
      type: 'CLAIM_SUBMISSION',
      title: 'New Ownership Claim Submitted',
      message: `A student has submitted an ownership claim on your listing "${listing.title}". Please review their evidence.`,
      relatedResourceId: claim._id,
    });

    return (await claim.populate([
      { path: 'claimantId', select: 'name email avatar role' },
      { path: 'listingId', select: 'title type status location images' },
    ])) as IClaim;
  }

  public static async getListingClaims(
    listingId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<IClaim[]> {
    const listing = await Listing.findById(listingId);
    if (!listing) {
      throw new AppError('Listing not found.', 404);
    }

    // Only the listing owner or an administrator can review claims for this listing
    if (listing.ownerId.toString() !== userId && userRole !== 'ADMIN') {
      throw new AppError('You are not authorized to view claims for this listing.', 403);
    }

    return Claim.find({ listingId: new mongoose.Types.ObjectId(listingId) })
      .sort({ createdAt: -1 })
      .populate('claimantId', 'name email avatar role');
  }

  public static async getIncomingClaims(userId: string, role: UserRole) {
    const filter = role === 'ADMIN'
      ? {}
      : { listingId: { $in: await Listing.distinct('_id', { ownerId: userId }) } };

    return Claim.find(filter)
      .select('listingId claimantId status createdAt')
      .sort({ createdAt: -1 })
      .populate('listingId', 'title')
      .populate('claimantId', 'name')
      .lean();
  }

  public static async getMyClaims(claimantId: string): Promise<IClaim[]> {
    return Claim.find({ claimantId: new mongoose.Types.ObjectId(claimantId) })
      .sort({ createdAt: -1 })
      .populate([
        {
          path: 'listingId',
          select: 'title type status location images price categoryId ownerId',
          populate: { path: 'ownerId', select: 'name email avatar' },
        },
      ]);
  }

  public static async getClaimById(
    claimId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<IClaim> {
    const claim = await Claim.findById(claimId).populate([
      { path: 'claimantId', select: 'name email avatar role' },
      { path: 'listingId', populate: { path: 'ownerId', select: 'name email avatar' } },
      { path: 'reviewedBy', select: 'name email' },
    ]);

    if (!claim) {
      throw new AppError('Claim record not found.', 404);
    }

    const listing = claim.listingId as any;
    const isClaimant = claim.claimantId._id.toString() === userId;
    const isOwner = listing?.ownerId?._id?.toString() === userId;

    if (!isClaimant && !isOwner && userRole !== 'ADMIN') {
      throw new AppError('You do not have permission to view this claim.', 403);
    }

    return claim;
  }

  public static async reviewClaim(
    claimId: string,
    reviewerId: string,
    userRole: UserRole,
    data: ReviewClaimInput,
  ): Promise<IClaim> {
    const claim = await Claim.findById(claimId).populate('listingId');
    if (!claim) {
      throw new AppError('Claim not found.', 404);
    }

    const listing = claim.listingId as any;
    if (!listing) {
      throw new AppError('Associated listing not found.', 404);
    }

    // Only listing owner or administrator can approve/reject claims
    if (listing.ownerId.toString() !== reviewerId && userRole !== 'ADMIN') {
      throw new AppError('You are not authorized to review or decide this claim.', 403);
    }

    if (claim.status !== 'PENDING') {
      throw new AppError(`Claim has already been reviewed and is marked as '${claim.status}'.`, 400);
    }

    claim.status = data.status;
    claim.reviewedBy = new mongoose.Types.ObjectId(reviewerId);
    claim.reviewedAt = new Date();
    if (data.feedback) {
      claim.feedback = data.feedback;
    }

    await claim.save();

    // If claim is APPROVED:
    // 1. Mark listing as COMPLETED (recovered)
    // 2. Reject or close remaining pending claims on this listing
    if (data.status === 'APPROVED') {
      await Listing.findByIdAndUpdate(listing._id, { status: 'COMPLETED' });

      // Auto-reject other pending claims
      await Claim.updateMany(
        {
          listingId: listing._id,
          _id: { $ne: claim._id },
          status: 'PENDING',
        },
        {
          status: 'REJECTED',
          feedback: 'Another verified claim was approved for this item.',
          reviewedBy: new mongoose.Types.ObjectId(reviewerId),
          reviewedAt: new Date(),
        },
      );

      // Notify claimant of approval
      await NotificationService.createNotification({
        userId: claim.claimantId,
        type: 'CLAIM_APPROVED',
        title: 'Ownership Claim Approved!',
        message: `Your claim for "${listing.title}" has been approved by the finder. You can now coordinate handover.`,
        relatedResourceId: claim._id,
      });
    } else {
      // Notify claimant of rejection
      await NotificationService.createNotification({
        userId: claim.claimantId,
        type: 'CLAIM_REJECTED',
        title: 'Ownership Claim Rejected',
        message: `Your claim for "${listing.title}" was not approved. ${data.feedback ? `Reason: ${data.feedback}` : ''}`,
        relatedResourceId: claim._id,
      });
    }

    return (await claim.populate([
      { path: 'claimantId', select: 'name email avatar' },
      { path: 'reviewedBy', select: 'name email' },
    ])) as IClaim;
  }
}
