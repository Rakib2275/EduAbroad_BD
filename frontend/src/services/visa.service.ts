import { api } from '@/lib/api';
import { ApiResponse, Country, VisaStatistics } from '@/types';

export const visaService = {
  async listCountryStats() {
    const res = await api.get<ApiResponse<VisaStatistics[]>>(
      '/visa-statistics/countries'
    );
    return res.data.data!;
  },

  async getCountryStats(countryId: string) {
    const res = await api.get<
      ApiResponse<{ country: Country; statistics: VisaStatistics[] }>
    >(`/visa-statistics/countries/${countryId}`);
    return res.data.data!;
  },

  async getAgencyStats(agencyId: string) {
    const res = await api.get<
      ApiResponse<{
        agency: { id: string; name: string; slug: string; status: string };
        statistics: VisaStatistics[];
      }>
    >(`/visa-statistics/agencies/${agencyId}`);
    return res.data.data!;
  },

  async upsertCountryStat(payload: Record<string, unknown>) {
    const res = await api.post<ApiResponse<VisaStatistics>>(
      '/visa-statistics/countries',
      payload
    );
    return res.data.data!;
  },

  async addAgencyStat(agencyId: string, payload: Record<string, unknown>) {
    const res = await api.post<ApiResponse<VisaStatistics>>(
      `/visa-statistics/agencies/${agencyId}`,
      payload
    );
    return res.data.data!;
  },
};
