import { api } from '@/lib/api';
import { ApiResponse } from '@/types';

export const paymentService = {
  async createBkashPayment(payload: {
    applicationId: string;
    serviceId?: string;
    amountBdt?: number;
  }) {
    const res = await api.post<
      ApiResponse<{
        paymentID: string;
        bkashURL: string;
        amount: number;
        serviceTitle: string;
        applicationId: string;
      }>
    >('/payments/bkash/create', payload);
    return res.data.data!;
  },
};
