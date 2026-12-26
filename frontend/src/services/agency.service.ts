import { api } from '@/lib/api';
import {
  Agency,
  AgencyServiceItem,
  ApiResponse,
  DocumentType,
  VisaStatistics,
} from '@/types';

export const agencyService = {
  async listApproved(params?: Record<string, string | number | undefined>) {
    const res = await api.get<ApiResponse<Agency[]>>('/agencies', { params });
    return res.data;
  },

  async getById(id: string) {
    const res = await api.get<ApiResponse<Agency>>(`/agencies/${id}`);
    return res.data.data!;
  },

  async getOwnProfile() {
    const res = await api.get<ApiResponse<Agency>>('/agencies/me/profile');
    return res.data.data!;
  },

  async updateOwnProfile(formDataOrJson: FormData | Record<string, unknown>) {
    const isForm = formDataOrJson instanceof FormData;
    const res = await api.patch<ApiResponse<Agency>>(
      '/agencies/me/profile',
      formDataOrJson,
      isForm ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
    return res.data.data!;
  },

  async uploadDocument(title: string, documentType: DocumentType, file: File) {
    const form = new FormData();
    form.append('title', title);
    form.append('documentType', documentType);
    form.append('file', file);
    const res = await api.post('/agencies/me/documents', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  async listServices() {
    const res = await api.get<ApiResponse<AgencyServiceItem[]>>('/agencies/me/services');
    return res.data.data!;
  },

  async addService(payload: Partial<AgencyServiceItem>) {
    const res = await api.post<ApiResponse<AgencyServiceItem>>(
      '/agencies/me/services',
      payload
    );
    return res.data.data!;
  },

  async updateService(serviceId: string, payload: Partial<AgencyServiceItem>) {
    const res = await api.patch<ApiResponse<AgencyServiceItem>>(
      `/agencies/me/services/${serviceId}`,
      payload
    );
    return res.data.data!;
  },

  async deleteService(serviceId: string) {
    await api.delete(`/agencies/me/services/${serviceId}`);
  },

  async getOwnStatistics() {
    const res = await api.get<ApiResponse<VisaStatistics[]>>('/agencies/me/statistics');
    return res.data.data!;
  },

  async getDashboard() {
    const res = await api.get<
      ApiResponse<{
        agencyStatus: string;
        averageRating: number;
        totalReviews: number;
        applications: {
          total: number;
          pending: number;
          underReview: number;
          accepted: number;
          completed: number;
          rejected: number;
        };
      }>
    >('/agencies/me/dashboard');
    return res.data.data!;
  },
};
