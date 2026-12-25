import { z } from 'zod';

export const countryIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createCountrySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    code: z.string().min(2).max(5).toUpperCase(),
    region: z.string().max(80).optional(),
    currency: z.string().min(3).max(10).toUpperCase(),
    avgTuitionMinUsd: z.coerce.number().int().min(0).optional(),
    avgTuitionMaxUsd: z.coerce.number().int().min(0).optional(),
    avgLivingCostMonthUsd: z.coerce.number().int().min(0).optional(),
    postStudyWorkYears: z.coerce.number().min(0).max(10).optional(),
    partTimeWorkHoursWeek: z.coerce.number().int().min(0).max(60).optional(),
    prPathwayAvailable: z.boolean().default(false),
    description: z.string().max(2000).optional(),
    flagUrl: z.string().url().optional(),
    isActive: z.boolean().default(true),
  }),
});

export const updateCountrySchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: createCountrySchema.shape.body.partial(),
});
