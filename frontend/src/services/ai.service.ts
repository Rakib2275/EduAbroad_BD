import { api } from '@/lib/api';
import { AIRecommendation, ApiResponse, DegreeLevel } from '@/types';

export const aiService = {
  async checkEligibility(payload: {
    targetDegree?: DegreeLevel;
    targetCountryIds?: string[];
    preferredSubjects?: string[];
    maxAnnualBudgetUsd?: number;
    intake?: string;
  }) {
    const res = await api.post<ApiResponse<AIRecommendation>>(
      '/ai/eligibility-check',
      payload
    );
    return res.data.data!;
  },

  async recommendCountries(payload: {
    targetDegree?: DegreeLevel;
    maxAnnualBudgetUsd?: number;
    prPriority?: boolean;
    partTimeWorkPriority?: boolean;
  }) {
    const res = await api.post<ApiResponse<AIRecommendation>>(
      '/ai/recommend-countries',
      payload
    );
    return res.data.data!;
  },

  async compareUniversities(payload: {
    universityIds: string[];
    programIds?: string[];
    criteria?: string[];
  }) {
    const res = await api.post<ApiResponse<AIRecommendation>>(
      '/ai/compare-universities',
      payload
    );
    return res.data.data!;
  },

  async listHistory() {
    const res = await api.get<ApiResponse<AIRecommendation[]>>('/ai/recommendations');
    return res.data.data!;
  },

  async getById(id: string) {
    const res = await api.get<ApiResponse<AIRecommendation>>(
      `/ai/recommendations/${id}`
    );
    return res.data.data!;
  },

  async remove(id: string) {
    await api.delete(`/ai/recommendations/${id}`);
  },
};
