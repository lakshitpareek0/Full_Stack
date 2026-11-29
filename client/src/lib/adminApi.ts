import { apiClient } from './api';
import { AdminAnalyticsSummary, Report } from '../types/admin';

export const adminApi = {
  getAnalytics: async (fresh: boolean = false): Promise<AdminAnalyticsSummary> => {
    const response = await apiClient.get<{ success: boolean; data: AdminAnalyticsSummary }>(
      `/admin/analytics${fresh ? '?fresh=true' : ''}`,
    );
    return response.data.data;
  },

  getReports: async (status?: string): Promise<Report[]> => {
    const response = await apiClient.get<{ success: boolean; data: Report[] }>(
      `/reports${status ? `?status=${status}` : ''}`,
    );
    return response.data.data;
  },

  resolveReport: async (
    id: string,
    status: 'RESOLVED' | 'DISMISSED',
    resolutionNotes?: string,
  ): Promise<Report> => {
    const response = await apiClient.patch<{ success: boolean; data: Report }>(
      `/reports/${id}/resolve`,
      { status, resolutionNotes },
    );
    return response.data.data;
  },

  submitReport: async (data: {
    targetType: 'LISTING' | 'USER' | 'CLAIM';
    targetId: string;
    reason: string;
    details?: string;
  }): Promise<Report> => {
    const response = await apiClient.post<{ success: boolean; data: Report }>('/reports', data);
    return response.data.data;
  },
};
