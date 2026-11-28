import api from './api';

export const notificationService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/notifications', { params });
    return data;
  },
  markRead: async (id) => {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data;
  },
  markAllRead: async () => {
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
  getAnnouncements: async (params = {}) => {
    const { data } = await api.get('/announcements', { params });
    return data;
  },
  createAnnouncement: async (payload) => {
    const { data } = await api.post('/announcements', payload);
    return data;
  },
  deleteAnnouncement: async (id) => {
    const { data } = await api.delete(`/announcements/${id}`);
    return data;
  },
};
