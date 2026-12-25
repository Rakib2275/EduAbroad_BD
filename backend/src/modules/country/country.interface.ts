export interface CreateCountryInput {
  name: string;
  code: string;
  region?: string;
  currency: string;
  avgTuitionMinUsd?: number;
  avgTuitionMaxUsd?: number;
  avgLivingCostMonthUsd?: number;
  postStudyWorkYears?: number;
  partTimeWorkHoursWeek?: number;
  prPathwayAvailable?: boolean;
  description?: string;
  flagUrl?: string;
  isActive?: boolean;
}

export type UpdateCountryInput = Partial<CreateCountryInput>;
