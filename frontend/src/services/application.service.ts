import { api } from '@/lib/api';
import {
  ApiResponse,
  Application,
  ApplicationStatus,
  ApplicationStatusHistory,
} from '@/types';

export const applicationService = {
  async create(payload: {
    agencyId: string;
    countryId: string;
    universityId?: string;
    programId?: string;
    intake: string;
    documentShareConsent: boolean;
    documentIds?: string[];
    studentNotes?: string;
  }) {
    const res = await api.post<ApiResponse<Application>>('/applications', payload);
    return res.data.data!;
  },

  async listMine(params?: { status?: ApplicationStatus; page?: number }) {
    const res = await api.get<ApiResponse<Application[]>>('/applications/me', {
      params,
    });
    return res.data;
  },

  async listAgencyApps(params?: { status?: ApplicationStatus; page?: number }) {
    const res = await api.get<ApiResponse<Application[]>>('/applications/agency', {
      params,
    });
    return res.data;
  },

  async getById(id: string) {
    const res = await api.get<ApiResponse<Application>>(`/applications/${id}`);
    return res.data.data!;
  },

  async updateStatus(
    id: string,
    payload: { status: ApplicationStatus; remarks?: string; agencyNotes?: string }
  ) {
    const res = await api.patch<ApiResponse<Application>>(
      `/applications/${id}/status`,
      payload
    );
    return res.data.data!;
  },

  async getHistory(id: string) {
    const res = await api.get<ApiResponse<ApplicationStatusHistory[]>>(
      `/applications/${id}/history`
    );
    return res.data.data!;
  },

  async withdraw(id: string) {
    await api.delete(`/applications/${id}`);
  },
};
