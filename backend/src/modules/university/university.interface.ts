import { DegreeLevel } from '@prisma/client';

export interface UniversityFilterQuery {
  countryId?: string;
  countryCode?: string;
  degreeLevel?: DegreeLevel;
  maxTuitionUsd?: number;
  maxRanking?: number;
  scholarshipAvailable?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateUniversityInput {
  countryId: string;
  name: string;
  city: string;
  qsRanking?: number;
  timesRanking?: number;
  tuitionMinUsd?: number;
  tuitionMaxUsd?: number;
  acceptanceRate?: number;
  isPublic?: boolean;
  website?: string;
  logoUrl?: string;
  description?: string;
  scholarshipAvailable?: boolean;
  isActive?: boolean;
}

export type UpdateUniversityInput = Partial<CreateUniversityInput>;
