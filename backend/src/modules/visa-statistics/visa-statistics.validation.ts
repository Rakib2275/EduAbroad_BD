import { z } from 'zod';
import { VerificationStatus } from '@prisma/client';

export const countryIdParamSchema = z.object({
  params: z.object({
    countryId: z.string().uuid(),
  }),
});

export const agencyIdParamSchema = z.object({
  params: z.object({
    agencyId: z.string().uuid(),
  }),
});

export const statIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createCountryVisaStatSchema = z.object({
  body: z.object({
    countryId: z.string().uuid(),
    reportingPeriod: z.string().min(2).max(100),
    year: z.coerce.number().int().min(2000).max(2035),
    totalApplications: z.coerce.number().int().min(1),
    approvedCount: z.coerce.number().int().min(0),
    refusedCount: z.coerce.number().int().min(0),
    pendingCount: z.coerce.number().int().min(0).default(0),
    sourceName: z.string().min(2).max(200),
    sourceUrl: z.string().url().optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const createAgencyVisaStatSchema = z.object({
  params: z.object({
    agencyId: z.string().uuid(),
  }),
  body: z.object({
    countryId: z.string().uuid(),
    reportingPeriod: z.string().min(2).max(100),
    year: z.coerce.number().int().min(2000).max(2035),
    totalApplications: z.coerce.number().int().min(1),
    approvedCount: z.coerce.number().int().min(0),
    refusedCount: z.coerce.number().int().min(0),
    pendingCount: z.coerce.number().int().min(0).default(0),
    sourceName: z.string().min(2).max(200),
    sourceUrl: z.string().url().optional(),
    evidenceFileUrl: z.string().url().optional(),
    verificationStatus: z
      .nativeEnum(VerificationStatus)
      .default(VerificationStatus.VERIFIED),
    notes: z.string().max(1000).optional(),
  }),
});

export const updateVisaStatSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    reportingPeriod: z.string().min(2).max(100).optional(),
    totalApplications: z.coerce.number().int().min(1).optional(),
    approvedCount: z.coerce.number().int().min(0).optional(),
    refusedCount: z.coerce.number().int().min(0).optional(),
    pendingCount: z.coerce.number().int().min(0).optional(),
    sourceName: z.string().min(2).max(200).optional(),
    sourceUrl: z.string().url().optional(),
    verificationStatus: z.nativeEnum(VerificationStatus).optional(),
    notes: z.string().max(1000).optional(),
  }),
});
