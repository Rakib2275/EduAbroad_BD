import { api } from '@/lib/api';
import { ApiResponse, AppNotification } from '@/types';

export const notificationService = {
  async list(unreadOnly?: boolean) {
    const res = await api.get<
      ApiResponse<{ notifications: AppNotification[]; unreadCount: number }>
    >('/notifications', { params: unreadOnly ? { unreadOnly: 'true' } : undefined });
    return res.data.data!;
  },

  async markAsRead(id: string) {
    await api.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead() {
    await api.patch('/notifications/read-all');
  },

  async remove(id: string) {
    await api.delete(`/notifications/${id}`);
  },
};
