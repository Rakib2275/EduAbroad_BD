import { DegreeLevel } from '@prisma/client';

export interface EligibilityCheckInput {
  targetDegree?: DegreeLevel;
  targetCountryIds?: string[];
  preferredSubjects?: string[];
  maxAnnualBudgetUsd?: number;
  intake?: string;
}

export interface RecommendCountriesInput {
  targetDegree?: DegreeLevel;
  maxAnnualBudgetUsd?: number;
  prPriority?: boolean;
  partTimeWorkPriority?: boolean;
}

export interface CompareUniversitiesInput {
  universityIds: string[];
  programIds?: string[];
  criteria?: string[];
}

export interface AIServiceRecommendationItem {
  universityId?: string;
  programId?: string;
  countryName: string;
  universityName?: string;
  programName?: string;
  eligibilityScore: number;
  matchCategory: string;
  shapExplanations?: Record<string, unknown>;
  llmReasoning?: string;
  estimatedTuition?: number;
}
