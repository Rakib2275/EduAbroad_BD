import { api } from '@/lib/api';
import { ApiResponse, Country } from '@/types';

export const countryService = {
  async list() {
    const res = await api.get<ApiResponse<Country[]>>('/countries');
    return res.data.data!;
  },

  async getById(id: string) {
    const res = await api.get<ApiResponse<Country>>(`/countries/${id}`);
    return res.data.data!;
  },

  async create(payload: Partial<Country>) {
    const res = await api.post<ApiResponse<Country>>('/countries', payload);
    return res.data.data!;
  },

  async update(id: string, payload: Partial<Country>) {
    const res = await api.patch<ApiResponse<Country>>(`/countries/${id}`, payload);
    return res.data.data!;
  },

  async remove(id: string) {
    await api.delete(`/countries/${id}`);
  },
};
