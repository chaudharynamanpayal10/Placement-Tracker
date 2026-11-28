import api from './api';

export const driveService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/drives', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/drives/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/drives', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/drives/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/drives/${id}`);
    return data;
  },
  checkEligibility: async (id) => {
    const { data } = await api.get(`/drives/${id}/eligibility`);
    return data;
  },
};
