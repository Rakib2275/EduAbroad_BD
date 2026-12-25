import { DocumentType } from '@prisma/client';

export interface AgencyFilterQuery {
  country?: string;
  minRating?: number;
  city?: string;
  maxFeeBdt?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UpdateAgencyProfileInput {
  name?: string;
  tagline?: string;
  description?: string;
  phone?: string;
  website?: string;
  officeAddress?: string;
  city?: string;
  supportedCountries?: string[];
  serviceFeeMinBdt?: number;
  serviceFeeMaxBdt?: number;
  establishedYear?: number;
}

export interface CreateAgencyServiceInput {
  title: string;
  description?: string;
  feeBdt?: number;
  estimatedDays?: number;
  isActive?: boolean;
}

export interface UploadAgencyDocumentInput {
  title: string;
  documentType: DocumentType;
  file: Express.Multer.File;
}
