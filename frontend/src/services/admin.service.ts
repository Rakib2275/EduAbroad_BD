import { api } from '@/lib/api';
import {
  Agency,
  AgencyReview,
  AgencyStatus,
  ApiResponse,
  Application,
  AuthUser,
  ReviewStatus,
  Role,
} from '@/types';

export const adminService = {
  async getDashboard() {
    const res = await api.get<
      ApiResponse<{
        users: { total: number; students: number };
        agencies: { total: number; pending: number; approved: number };
        catalog: { countries: number; universities: number; programs: number };
        applications: { total: number; accepted: number };
        aiRecommendationsCount: number;
      }>
    >('/admin/dashboard');
    return res.data.data!;
  },

  async listUsers(params?: { role?: Role; search?: string; page?: number }) {
    const res = await api.get<ApiResponse<AuthUser[]>>('/admin/users', { params });
    return res.data;
  },

  async suspendUser(id: string, suspend: boolean, reason?: string) {
    const res = await api.patch(`/admin/users/${id}/suspend`, { suspend, reason });
    return res.data.data;
  },

  async listAgencies(params?: { status?: AgencyStatus; search?: string; page?: number }) {
    const res = await api.get<ApiResponse<Agency[]>>('/admin/agencies', { params });
    return res.data;
  },

  async approveAgency(id: string) {
    const res = await api.patch(`/admin/agencies/${id}/approve`);
    return res.data.data;
  },

  async rejectAgency(id: string, reason: string) {
    const res = await api.patch(`/admin/agencies/${id}/reject`, { reason });
    return res.data.data;
  },

  async suspendAgency(id: string, reason?: string) {
    const res = await api.patch(`/admin/agencies/${id}/suspend`, { reason });
    return res.data.data;
  },

  async listApplications(params?: { page?: number }) {
    const res = await api.get<ApiResponse<Application[]>>('/admin/applications', {
      params,
    });
    return res.data;
  },

  async listReviews(params?: { status?: ReviewStatus; page?: number }) {
    const res = await api.get<ApiResponse<AgencyReview[]>>('/admin/reviews', {
      params,
    });
    return res.data;
  },

  async moderateReview(id: string, status: ReviewStatus, reason?: string) {
    const res = await api.patch(`/admin/reviews/${id}/moderate`, { status, reason });
    return res.data.data;
  },

  async getAuditLogs(page = 1) {
    const res = await api.get<
      ApiResponse<
        Array<{
          id: string;
          action: string;
          targetType: string;
          targetId: string;
          details?: Record<string, unknown>;
          createdAt: string;
          admin?: { fullName: string; email: string };
        }>
      >
    >('/admin/audit-logs', { params: { page } });
    return res.data;
  },

  async importUniversitiesCsv(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<
      ApiResponse<{
        totalRows: number;
        createdCount: number;
        updatedCount: number;
        skippedCount: number;
      }>
    >('/admin/universities/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data!;
  },

  async importProgramsCsv(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<
      ApiResponse<{
        totalRows: number;
        createdCount: number;
        skippedCount: number;
      }>
    >('/admin/programs/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data!;
  },

  async importCountriesCsv(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<
      ApiResponse<{
        totalRows: number;
        createdCount: number;
        updatedCount: number;
        skippedCount: number;
      }>
    >('/admin/countries/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data!;
  },
};
