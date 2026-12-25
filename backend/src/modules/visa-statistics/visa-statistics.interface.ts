import { VerificationStatus } from '@prisma/client';

export interface CreateCountryVisaStatInput {
  countryId: string;
  reportingPeriod: string;
  year: number;
  totalApplications: number;
  approvedCount: number;
  refusedCount: number;
  pendingCount?: number;
  sourceName: string;
  sourceUrl?: string;
  notes?: string;
}

export interface CreateAgencyVisaStatInput {
  countryId: string;
  reportingPeriod: string;
  year: number;
  totalApplications: number;
  approvedCount: number;
  refusedCount: number;
  pendingCount?: number;
  sourceName: string;
  sourceUrl?: string;
  evidenceFileUrl?: string;
  verificationStatus?: VerificationStatus;
  notes?: string;
}

export interface UpdateVisaStatInput {
  reportingPeriod?: string;
  totalApplications?: number;
  approvedCount?: number;
  refusedCount?: number;
  pendingCount?: number;
  sourceName?: string;
  sourceUrl?: string;
  verificationStatus?: VerificationStatus;
  notes?: string;
}
