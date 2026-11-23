import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { ApiResponse, HealthData } from '../types/health';

export const useHealth = () => {
  return useQuery({
    queryKey: ['system-health'],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<HealthData>>('/health');
      return response.data.data;
    },
    refetchInterval: 15000, // Poll every 15s to keep status fresh
    retry: 2,
  });
};
