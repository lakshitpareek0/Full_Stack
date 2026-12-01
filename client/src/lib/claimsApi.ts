import { apiClient } from './api';
import { Claim, CreateClaimInput, ReviewClaimInput, Notification } from '../types/lostAndFound';

export const claimsApi = {
  async submitClaim(data: CreateClaimInput): Promise<Claim> {
    const res = await apiClient.post<{ success: boolean; data: { claim: Claim } }>('/claims', data);
    return res.data.data.claim;
  },

  async getListingClaims(listingId: string): Promise<Claim[]> {
    const res = await apiClient.get<{ success: boolean; data: { claims: Claim[] } }>(`/claims/listing/${listingId}`);
    return res.data.data.claims;
  },

  async getIncomingClaims() {
    type IncomingClaim = {
      _id: string;
      listingId: { _id: string; title: string } | null;
      claimantId: { name: string } | null;
      status: Claim['status'];
    };
    const res = await apiClient.get<{ data: { claims: IncomingClaim[] } }>('/claims/incoming');
    return res.data.data.claims;
  },

  async getMyClaims(): Promise<Claim[]> {
    const res = await apiClient.get<{ success: boolean; data: { claims: Claim[] } }>('/claims/my');
    return res.data.data.claims;
  },

  async getClaimById(id: string): Promise<Claim> {
    const res = await apiClient.get<{ success: boolean; data: { claim: Claim } }>(`/claims/${id}`);
    return res.data.data.claim;
  },

  async reviewClaim(claimId: string, data: ReviewClaimInput): Promise<Claim> {
    const res = await apiClient.patch<{ success: boolean; data: { claim: Claim } }>(`/claims/${claimId}/review`, data);
    return res.data.data.claim;
  },

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    const res = await apiClient.get<{ success: boolean; data: { notifications: Notification[] } }>('/notifications');
    return res.data.data.notifications;
  },

  async markNotificationRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiClient.patch('/notifications/mark-all-read');
  },
};
