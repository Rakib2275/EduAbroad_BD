import { z } from 'zod';
import { DegreeLevel } from '@prisma/client';

const admissionRequirementBody = z.object({
  minCgpa: z.coerce.number().min(0).max(10).optional(),
  cgpaScale: z.coerce.number().min(1).max(10).default(4.0),
  minSscGpa: z.coerce.number().min(0).max(5).optional(),
  minHscGpa: z.coerce.number().min(0).max(5).optional(),
  minIeltsOverall: z.coerce.number().min(0).max(9).optional(),
  minIeltsBand: z.coerce.number().min(0).max(9).optional(),
  minToefl: z.coerce.number().int().min(0).max(120).optional(),
  minPte: z.coerce.number().int().min(10).max(90).optional(),
  minDuolingo: z.coerce.number().int().min(10).max(160).optional(),
  moiAccepted: z.boolean().default(false),
  maxStudyGapYears: z.coerce.number().min(0).max(30).optional(),
  minWorkExpYears: z.coerce.number().min(0).max(30).default(0),
  greRequired: z.boolean().default(false),
  minGre: z.coerce.number().int().min(260).max(340).optional(),
  gmatRequired: z.boolean().default(false),
  minGmat: z.coerce.number().int().min(200).max(800).optional(),
  requiredDocuments: z.array(z.string()).default([]),
  additionalNotes: z.string().max(1000).optional(),
});

export const listProgramsQuerySchema = z.object({
  query: z.object({
    countryId: z.string().uuid().optional(),
    universityId: z.string().uuid().optional(),
    degreeLevel: z.nativeEnum(DegreeLevel).optional(),
    subjectArea: z.string().optional(),
    maxTuitionUsd: z.coerce.number().int().min(0).optional(),
    maxCgpa: z.coerce.number().min(0).max(10).optional(),
    maxIelts: z.coerce.number().min(0).max(9).optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});

export const programIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createProgramSchema = z.object({
  params: z.object({
    universityId: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(2).max(200),
    degreeLevel: z.nativeEnum(DegreeLevel),
    subjectArea: z.string().min(2).max(150),
    durationMonths: z.coerce.number().int().min(1).max(120),
    tuitionFeeUsd: z.coerce.number().int().min(0),
    applicationFeeUsd: z.coerce.number().int().min(0).default(0),
    intakes: z.array(z.string()).default([]),
    deliveryMode: z.string().default('ON_CAMPUS'),
    scholarshipInfo: z.string().max(1000).optional(),
    isActive: z.boolean().default(true),
    admissionRequirement: admissionRequirementBody.optional(),
  }),
});

export const updateProgramSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: createProgramSchema.shape.body.partial(),
});
