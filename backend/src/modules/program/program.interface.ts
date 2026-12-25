import { DegreeLevel } from '@prisma/client';

export interface ProgramFilterQuery {
  countryId?: string;
  universityId?: string;
  degreeLevel?: DegreeLevel;
  subjectArea?: string;
  maxTuitionUsd?: number;
  maxCgpa?: number;
  maxIelts?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdmissionRequirementInput {
  minCgpa?: number;
  cgpaScale?: number;
  minSscGpa?: number;
  minHscGpa?: number;
  minIeltsOverall?: number;
  minIeltsBand?: number;
  minToefl?: number;
  minPte?: number;
  minDuolingo?: number;
  moiAccepted?: boolean;
  maxStudyGapYears?: number;
  minWorkExpYears?: number;
  greRequired?: boolean;
  minGre?: number;
  gmatRequired?: boolean;
  minGmat?: number;
  requiredDocuments?: string[];
  additionalNotes?: string;
}

export interface CreateProgramInput {
  name: string;
  degreeLevel: DegreeLevel;
  subjectArea: string;
  durationMonths: number;
  tuitionFeeUsd: number;
  applicationFeeUsd?: number;
  intakes?: string[];
  deliveryMode?: string;
  scholarshipInfo?: string;
  isActive?: boolean;
  admissionRequirement?: AdmissionRequirementInput;
}

export type UpdateProgramInput = Partial<CreateProgramInput>;
