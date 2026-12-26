import { api } from '@/lib/api';
import { AgencyReview, ApiResponse } from '@/types';

export const reviewService = {
  async listByAgency(agencyId: string, page = 1) {
    const res = await api.get<
      ApiResponse<{
        summary: { id: string; name: string; averageRating: number; totalReviews: number };
        reviews: AgencyReview[];
      }>
    >(`/agencies/${agencyId}/reviews`, { params: { page } });
    return res.data;
  },

  async create(
    agencyId: string,
    payload: { rating: number; title?: string; comment: string; applicationId?: string }
  ) {
    const res = await api.post<ApiResponse<AgencyReview>>(
      `/agencies/${agencyId}/reviews`,
      payload
    );
    return res.data.data!;
  },

  async respond(reviewId: string, message: string) {
    const res = await api.post(`/reviews/${reviewId}/respond`, { message });
    return res.data.data;
  },

  async remove(reviewId: string) {
    await api.delete(`/reviews/${reviewId}`);
  },
};
