import { z } from 'zod';

export const createClaimSchema = z.object({
  listingId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid listing ID format'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters detailing proof of ownership')
    .max(2000, 'Description cannot exceed 2000 characters'),
  evidence: z
    .array(z.string().url('Evidence item must be a valid URL'))
    .max(10, 'Maximum 10 evidence items')
    .optional()
    .default([]),
});

export const reviewClaimSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED'], {
    errorMap: () => ({ message: 'Decision must be either APPROVED or REJECTED' }),
  }),
  feedback: z.string().trim().max(500).optional(),
});

export type CreateClaimInput = z.infer<typeof createClaimSchema>;
export type ReviewClaimInput = z.infer<typeof reviewClaimSchema>;
