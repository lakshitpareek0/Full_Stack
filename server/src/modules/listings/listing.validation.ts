import { z } from 'zod';

export const createListingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title cannot exceed 100 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters'),
  price: z.coerce.number().min(0, 'Price must be greater than or equal to 0').default(0),
  type: z.enum(['SELL', 'LOST', 'FOUND', 'FREE']).default('SELL'),
  categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format'),
  images: z.array(z.string().url('Image must be a valid URL')).max(10, 'Max 10 images').optional().default([]),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).default('GOOD'),
  status: z.enum(['DRAFT', 'ACTIVE']).optional().default('ACTIVE'),
  location: z.string().trim().max(100, 'Location cannot exceed 100 characters').optional().default('Main Campus'),
});

export const updateListingSchema = z.object({
  title: z.string().trim().min(3).max(100).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  price: z.coerce.number().min(0).optional(),
  type: z.enum(['SELL', 'LOST', 'FOUND', 'FREE']).optional(),
  categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format').optional(),
  images: z.array(z.string().url()).max(10).optional(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).optional(),
  location: z.string().trim().max(100).optional(),
});

export const updateListingStatusSchema = z.object({
  status: z.enum(['DRAFT', 'PENDING', 'ACTIVE', 'RESERVED', 'COMPLETED', 'REJECTED']),
});

export const queryListingSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  search: z.string().trim().optional(),
  type: z.enum(['SELL', 'LOST', 'FOUND', 'FREE']).optional(),
  categoryId: z.string().optional(),
  status: z.enum(['DRAFT', 'PENDING', 'ACTIVE', 'RESERVED', 'COMPLETED', 'REJECTED']).optional(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sortBy: z.enum(['newest', 'oldest', 'price_asc', 'price_desc']).default('newest'),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type UpdateListingStatusInput = z.infer<typeof updateListingStatusSchema>;
export type QueryListingInput = z.infer<typeof queryListingSchema>;
