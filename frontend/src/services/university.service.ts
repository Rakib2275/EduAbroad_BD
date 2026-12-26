import { api } from '@/lib/api';
import { ApiResponse, University, UniversityProgram } from '@/types';

export const universityService = {
  async list(params?: Record<string, string | number | boolean | undefined>) {
    const res = await api.get<ApiResponse<University[]>>('/universities', { params });
    return res.data;
  },

  async getById(id: string) {
    const res = await api.get<ApiResponse<University>>(`/universities/${id}`);
    return res.data.data!;
  },

  async create(payload: Partial<University>) {
    const res = await api.post<ApiResponse<University>>('/universities', payload);
    return res.data.data!;
  },

  async update(id: string, payload: Partial<University>) {
    const res = await api.patch<ApiResponse<University>>(`/universities/${id}`, payload);
    return res.data.data!;
  },

  async remove(id: string) {
    await api.delete(`/universities/${id}`);
  },

  async listPrograms(params?: Record<string, string | number | undefined>) {
    const res = await api.get<ApiResponse<UniversityProgram[]>>('/programs', { params });
    return res.data;
  },

  async createProgram(universityId: string, payload: Record<string, unknown>) {
    const res = await api.post<ApiResponse<UniversityProgram>>(
      `/universities/${universityId}/programs`,
      payload
    );
    return res.data.data!;
  },

  async syncPrograms(universityId: string, force = false) {
    const res = await api.post<
      ApiResponse<{
        synced: boolean;
        cached: boolean;
        count: number;
        descriptionUpdated?: boolean;
        programs: UniversityProgram[];
        message?: string;
      }>
    >(`/universities/${universityId}/sync-programs`, undefined, {
      params: force ? { force: 'true' } : undefined,
    });
    return res.data.data!;
  },
};
