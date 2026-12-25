import { z } from 'zod';
import { DegreeLevel } from '@prisma/client';

export const listUniversitiesQuerySchema = z.object({
  query: z.object({
    countryId: z.string().uuid().optional(),
    countryCode: z.string().max(5).optional(),
    degreeLevel: z.nativeEnum(DegreeLevel).optional(),
    maxTuitionUsd: z.coerce.number().int().min(0).optional(),
    maxRanking: z.coerce.number().int().min(1).optional(),
    scholarshipAvailable: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});

export const universityIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createUniversitySchema = z.object({
  body: z.object({
    countryId: z.string().uuid(),
    name: z.string().min(2).max(200),
    city: z.string().min(2).max(100),
    qsRanking: z.coerce.number().int().min(1).optional(),
    timesRanking: z.coerce.number().int().min(1).optional(),
    tuitionMinUsd: z.coerce.number().int().min(0).optional(),
    tuitionMaxUsd: z.coerce.number().int().min(0).optional(),
    acceptanceRate: z.coerce.number().min(0).max(100).optional(),
    isPublic: z.boolean().default(true),
    website: z.string().url().optional().or(z.literal('')),
    logoUrl: z.string().url().optional(),
    description: z.string().max(3000).optional(),
    scholarshipAvailable: z.boolean().default(false),
    isActive: z.boolean().default(true),
  }),
});

export const updateUniversitySchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: createUniversitySchema.shape.body.partial(),
});
