import { Listing } from './marketplace';
import { User } from './auth';

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Claim {
  _id: string;
  listingId: Listing;
  claimantId: User;
  description: string;
  evidence: string[];
  status: ClaimStatus;
  reviewedBy?: User;
  reviewedAt?: string;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClaimInput {
  listingId: string;
  description: string;
  evidence?: string[];
}

export interface ReviewClaimInput {
  status: 'APPROVED' | 'REJECTED';
  feedback?: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedResourceId?: string;
  readAt?: string | null;
  createdAt: string;
}
