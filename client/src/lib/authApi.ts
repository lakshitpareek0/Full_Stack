import { apiClient } from './api';
import { User, AuthResponse, ProfileResponse, UsersListResponse } from '../types/auth';

export const authApi = {
  async register(data: { name: string; email: string; password: string }): Promise<User> {
    const res = await apiClient.post<{ success: boolean; data: AuthResponse }>('/auth/register', data);
    return res.data.data.user;
  },

  async login(credentials: { email: string; password: string }): Promise<User> {
    const res = await apiClient.post<{ success: boolean; data: AuthResponse }>('/auth/login', credentials);
    return res.data.data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<{ success: boolean; data: { user: User } }>('/auth/me');
    return res.data.data.user;
  },

  async getProfile(): Promise<User> {
    const res = await apiClient.get<{ success: boolean; data: ProfileResponse }>('/users/profile');
    return res.data.data.profile;
  },

  async updateProfile(data: { name?: string; avatar?: string }): Promise<User> {
    const res = await apiClient.patch<{ success: boolean; data: ProfileResponse }>('/users/profile', data);
    return res.data.data.profile;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<void> {
    await apiClient.post('/users/change-password', data);
  },

  // Admin APIs
  async getAllUsers(): Promise<User[]> {
    const res = await apiClient.get<{ success: boolean; data: UsersListResponse }>('/users');
    return res.data.data.users;
  },

  async updateUserStatus(userId: string, status: 'ACTIVE' | 'SUSPENDED'): Promise<User> {
    const res = await apiClient.patch<{ success: boolean; data: { user: User } }>(`/users/${userId}/status`, { status });
    return res.data.data.user;
  },
};
