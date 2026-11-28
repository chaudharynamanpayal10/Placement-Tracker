import api from './api';

export const adminService = {
  getUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  createOfficer: async (payload) => {
    const { data } = await api.post('/admin/users/officer', payload);
    return data;
  },
  toggleUserStatus: async (id, isActive) => {
    const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
    return data;
  },
  deleteUser: async (id) => {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  },
  getDepartments: async () => {
    const { data } = await api.get('/admin/departments');
    return data;
  },
  getPublicDepartments: async () => {
    const { data } = await api.get('/departments');
    return data;
  },
  createDepartment: async (payload) => {
    const { data } = await api.post('/admin/departments', payload);
    return data;
  },
  updateDepartment: async (id, payload) => {
    const { data } = await api.put(`/admin/departments/${id}`, payload);
    return data;
  },
  deleteDepartment: async (id) => {
    const { data } = await api.delete(`/admin/departments/${id}`);
    return data;
  },
  getSettings: async () => {
    const { data } = await api.get('/admin/settings');
    return data;
  },
  updateSettings: async (payload) => {
    const { data } = await api.put('/admin/settings', payload);
    return data;
  },
  getActivityLogs: async (params = {}) => {
    const { data } = await api.get('/admin/activity-logs', { params });
    return data;
  },
};
