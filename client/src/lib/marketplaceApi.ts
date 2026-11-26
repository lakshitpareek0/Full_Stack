import { apiClient } from './api';
import {
  Category,
  Listing,
  PaginatedListings,
  ListingQueryParams,
  CreateListingInput,
  UpdateListingInput,
  ListingStatus,
} from '../types/marketplace';

export const marketplaceApi = {
  // Categories
  async getCategories(): Promise<Category[]> {
    const res = await apiClient.get<{ success: boolean; data: { categories: Category[] } }>('/categories');
    return res.data.data.categories;
  },

  // Listings Query & Browse
  async getListings(params: ListingQueryParams): Promise<PaginatedListings> {
    const res = await apiClient.get<{ success: boolean; data: PaginatedListings }>('/listings', {
      params,
    });
    return res.data.data;
  },

  async getListingById(id: string): Promise<Listing> {
    const res = await apiClient.get<{ success: boolean; data: { listing: Listing } }>(`/listings/${id}`);
    return res.data.data.listing;
  },

  async getMyListings(): Promise<Listing[]> {
    const res = await apiClient.get<{ success: boolean; data: { listings: Listing[] } }>('/listings/my');
    return res.data.data.listings;
  },

  // Listings Mutations
  async createListing(data: CreateListingInput): Promise<Listing> {
    const res = await apiClient.post<{ success: boolean; data: { listing: Listing } }>('/listings', data);
    return res.data.data.listing;
  },

  async updateListing(id: string, data: UpdateListingInput): Promise<Listing> {
    const res = await apiClient.patch<{ success: boolean; data: { listing: Listing } }>(`/listings/${id}`, data);
    return res.data.data.listing;
  },

  async deleteListing(id: string): Promise<void> {
    await apiClient.delete(`/listings/${id}`);
  },

  async updateListingStatus(id: string, status: ListingStatus): Promise<Listing> {
    const res = await apiClient.patch<{ success: boolean; data: { listing: Listing } }>(`/listings/${id}/status`, {
      status,
    });
    return res.data.data.listing;
  },

  // File Upload
  async uploadSingleImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post<{ success: boolean; data: { url: string } }>('/upload/single', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data.url;
  },

  async uploadMultipleImages(files: File[]): Promise<string[]> {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    const res = await apiClient.post<{ success: boolean; data: { urls: string[] } }>('/upload/multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data.urls;
  },
};
