import { z } from 'zod';
import {
  AgencyStatus,
  ApplicationStatus,
  ReviewStatus,
  Role,
  UserStatus,
} from '@prisma/client';

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const adminUsersQuerySchema = z.object({
  query: z.object({
    role: z.nativeEnum(Role).optional(),
    status: z.nativeEnum(UserStatus).optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const suspendUserSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    suspend: z.boolean().default(true),
    reason: z.string().max(500).optional(),
  }),
});

export const adminAgenciesQuerySchema = z.object({
  query: z.object({
    status: z.nativeEnum(AgencyStatus).optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const rejectAgencySchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    reason: z.string().min(5, 'Rejection reason is required').max(1000),
  }),
});

export const suspendAgencySchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z
    .object({
      reason: z.string().max(1000).optional(),
    })
    .optional(),
});

export const adminApplicationsQuerySchema = z.object({
  query: z.object({
    status: z.nativeEnum(ApplicationStatus).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const adminReviewsQuerySchema = z.object({
  query: z.object({
    status: z.nativeEnum(ReviewStatus).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const moderateReviewSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum([
      ReviewStatus.APPROVED,
      ReviewStatus.HIDDEN,
      ReviewStatus.FLAGGED,
    ]),
    reason: z.string().max(500).optional(),
  }),
});
