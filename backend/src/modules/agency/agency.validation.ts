import { z } from 'zod';
import { DocumentType } from '@prisma/client';

export const listAgenciesQuerySchema = z.object({
  query: z.object({
    country: z.string().optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    city: z.string().optional(),
    maxFeeBdt: z.coerce.number().int().min(0).optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});

export const agencyIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateAgencyProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150).optional(),
    tagline: z.string().max(250).optional(),
    description: z.string().max(3000).optional(),
    phone: z.string().min(8).max(20).optional(),
    website: z.string().url().optional().or(z.literal('')),
    officeAddress: z.string().min(5).max(300).optional(),
    city: z.string().min(2).max(80).optional(),
    supportedCountries: z
      .union([z.array(z.string()), z.string().transform((v) => v.split(',').map((s) => s.trim()))])
      .optional(),
    serviceFeeMinBdt: z.coerce.number().int().min(0).optional(),
    serviceFeeMaxBdt: z.coerce.number().int().min(0).optional(),
    establishedYear: z.coerce.number().int().min(1950).max(new Date().getFullYear()).optional(),
  }),
});

export const uploadAgencyDocSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(150),
    documentType: z.nativeEnum(DocumentType),
  }),
});

export const createAgencyServiceSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(150),
    description: z.string().max(1000).optional(),
    feeBdt: z.coerce.number().int().min(0).optional(),
    estimatedDays: z.coerce.number().int().min(1).max(365).optional(),
    isActive: z.boolean().default(true),
  }),
});

export const updateAgencyServiceSchema = z.object({
  params: z.object({
    serviceId: z.string().uuid(),
  }),
  body: createAgencyServiceSchema.shape.body.partial(),
});

export const serviceIdParamSchema = z.object({
  params: z.object({
    serviceId: z.string().uuid(),
  }),
});
