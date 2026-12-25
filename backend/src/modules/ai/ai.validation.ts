import { z } from 'zod';
import { DegreeLevel } from '@prisma/client';

export const eligibilityCheckSchema = z.object({
  body: z.object({
    targetDegree: z.nativeEnum(DegreeLevel).optional(),
    targetCountryIds: z.array(z.string().uuid()).optional(),
    preferredSubjects: z.array(z.string()).optional(),
    maxAnnualBudgetUsd: z.coerce.number().int().min(0).optional(),
    intake: z.string().max(60).optional(),
  }),
});

export const recommendCountriesSchema = z.object({
  body: z.object({
    targetDegree: z.nativeEnum(DegreeLevel).optional(),
    maxAnnualBudgetUsd: z.coerce.number().int().min(0).optional(),
    prPriority: z.boolean().default(false),
    partTimeWorkPriority: z.boolean().default(false),
  }),
});

export const compareUniversitiesSchema = z.object({
  body: z.object({
    universityIds: z
      .array(z.string().uuid())
      .min(2, 'Select at least 2 universities to compare')
      .max(5, 'Cannot compare more than 5 universities at once'),
    programIds: z.array(z.string().uuid()).optional(),
    criteria: z.array(z.string()).optional(),
  }),
});

export const recommendationIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});
