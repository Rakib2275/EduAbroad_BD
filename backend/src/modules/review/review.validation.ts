import { z } from 'zod';

export const agencyReviewsParamSchema = z.object({
  params: z.object({
    agencyId: z.string().uuid(),
  }),
});

export const createReviewSchema = z.object({
  params: z.object({
    agencyId: z.string().uuid(),
  }),
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5),
    title: z.string().max(150).optional(),
    comment: z.string().min(10).max(2000),
    applicationId: z.string().uuid().optional(),
  }),
});

export const updateReviewSchema = z.object({
  params: z.object({
    reviewId: z.string().uuid(),
  }),
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5).optional(),
    title: z.string().max(150).optional(),
    comment: z.string().min(10).max(2000).optional(),
  }),
});

export const reviewIdParamSchema = z.object({
  params: z.object({
    reviewId: z.string().uuid(),
  }),
});

export const agencyResponseSchema = z.object({
  params: z.object({
    reviewId: z.string().uuid(),
  }),
  body: z.object({
    message: z.string().min(3).max(1500),
  }),
});
