import api from './api';

export const companyService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/companies', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/companies/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/companies', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/companies/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/companies/${id}`);
    return data;
  },
};
