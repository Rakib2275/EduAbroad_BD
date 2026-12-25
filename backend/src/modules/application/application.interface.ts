import { ApplicationStatus } from '@prisma/client';

export interface CreateApplicationInput {
  agencyId: string;
  countryId: string;
  universityId?: string;
  programId?: string;
  intake: string;
  documentShareConsent: boolean;
  documentIds?: string[];
  studentNotes?: string;
}

export interface UpdateApplicationStatusInput {
  status: ApplicationStatus;
  remarks?: string;
  agencyNotes?: string;
}
