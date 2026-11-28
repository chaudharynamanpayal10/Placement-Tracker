import api from './api';

export const applicationService = {
  apply: async (driveId) => {
    const { data } = await api.post(`/applications/${driveId}`);
    return data;
  },
  getMyApplications: async (params = {}) => {
    const { data } = await api.get('/applications/my-applications', { params });
    return data;
  },
  getAll: async (params = {}) => {
    const { data } = await api.get('/applications', { params });
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/applications/${id}/status`, payload);
    return data;
  },
};
