import { z } from 'zod';
import { ApplicationStatus } from '@prisma/client';

export const createApplicationSchema = z.object({
  body: z.object({
    agencyId: z.string().uuid(),
    countryId: z.string().uuid(),
    universityId: z.string().uuid().optional(),
    programId: z.string().uuid().optional(),
    intake: z.string().min(2).max(60),
    documentShareConsent: z
      .boolean()
      .refine((v) => v === true, 'Document sharing consent is required'),
    documentIds: z.array(z.string().uuid()).optional(),
    studentNotes: z.string().max(1500).optional(),
  }),
});

export const applicationIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateApplicationStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    status: z.enum([
      ApplicationStatus.UNDER_REVIEW,
      ApplicationStatus.ACCEPTED,
      ApplicationStatus.REJECTED,
      ApplicationStatus.IN_PROGRESS,
      ApplicationStatus.COMPLETED,
    ]),
    remarks: z.string().max(1000).optional(),
    agencyNotes: z.string().max(1500).optional(),
  }),
});

export const listApplicationsQuerySchema = z.object({
  query: z.object({
    status: z.nativeEnum(ApplicationStatus).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});
