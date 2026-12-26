import { api } from '@/lib/api';
import {
  AcademicRecord,
  ApiResponse,
  DocumentType,
  StudentDocument,
  StudentProfile,
  University,
} from '@/types';

export const studentService = {
  async getProfile() {
    const res = await api.get<ApiResponse<StudentProfile>>('/students/me');
    return res.data.data!;
  },

  async updateProfile(payload: Record<string, unknown>) {
    const res = await api.patch<ApiResponse<StudentProfile>>(
      '/students/me/profile',
      payload
    );
    return res.data.data!;
  },

  async updateProfilePicture(file: File) {
    const form = new FormData();
    form.append('file', file);
    const res = await api.patch<ApiResponse<{ id: string; profilePictureUrl: string }>>(
      '/students/me/profile-picture',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data.data!;
  },

  async listAcademics() {
    const res = await api.get<ApiResponse<AcademicRecord[]>>('/students/me/academics');
    return res.data.data!;
  },

  async addAcademic(payload: Omit<AcademicRecord, 'id' | 'studentId'>) {
    const res = await api.post<ApiResponse<AcademicRecord>>(
      '/students/me/academics',
      payload
    );
    return res.data.data!;
  },

  async updateAcademic(recordId: string, payload: Partial<AcademicRecord>) {
    const res = await api.patch<ApiResponse<AcademicRecord>>(
      `/students/me/academics/${recordId}`,
      payload
    );
    return res.data.data!;
  },

  async deleteAcademic(recordId: string) {
    await api.delete(`/students/me/academics/${recordId}`);
  },

  async listDocuments() {
    const res = await api.get<ApiResponse<StudentDocument[]>>('/students/me/documents');
    return res.data.data!;
  },

  async uploadDocument(title: string, documentType: DocumentType, file: File) {
    const form = new FormData();
    form.append('title', title);
    form.append('documentType', documentType);
    form.append('file', file);
    const res = await api.post<ApiResponse<StudentDocument>>(
      '/students/me/documents',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data.data!;
  },

  async deleteDocument(docId: string) {
    await api.delete(`/students/me/documents/${docId}`);
  },

  async listSavedUniversities() {
    const res = await api.get<
      ApiResponse<Array<{ id: string; universityId: string; notes?: string; university: University }>>
    >('/students/me/saved-universities');
    return res.data.data!;
  },

  async saveUniversity(universityId: string, notes?: string) {
    const res = await api.post(`/students/me/saved-universities/${universityId}`, {
      notes,
    });
    return res.data;
  },

  async removeSavedUniversity(universityId: string) {
    await api.delete(`/students/me/saved-universities/${universityId}`);
  },
};
