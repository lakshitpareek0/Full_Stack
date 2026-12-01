export type ListingType = 'SELL' | 'LOST' | 'FOUND' | 'FREE';
export const isLostOrFound = (type: ListingType) => type === 'LOST' || type === 'FOUND';

export type ListingCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';
export type ListingStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'RESERVED' | 'COMPLETED' | 'REJECTED';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface ListingOwner {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  type: ListingType;
  categoryId: Category;
  ownerId: ListingOwner;
  images: string[];
  condition: ListingCondition;
  status: ListingStatus;
  location: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedListings {
  listings: Listing[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ListingQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: ListingType;
  categoryId?: string;
  condition?: ListingCondition;
  status?: ListingStatus;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc';
}

export interface CreateListingInput {
  title: string;
  description: string;
  price: number;
  type: ListingType;
  categoryId: string;
  condition?: ListingCondition;
  location?: string;
  images?: string[];
  status?: 'ACTIVE' | 'DRAFT';
}

export interface UpdateListingInput {
  title?: string;
  description?: string;
  price?: number;
  type?: ListingType;
  categoryId?: string;
  condition?: ListingCondition;
  location?: string;
  images?: string[];
}
