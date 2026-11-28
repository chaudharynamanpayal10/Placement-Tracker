import api from './api';

export const analyticsService = {
  getOverview: async () => {
    const { data } = await api.get('/analytics/overview');
    return data;
  },
  getDepartmentWise: async () => {
    const { data } = await api.get('/analytics/department-wise');
    return data;
  },
  getCompanyWise: async () => {
    const { data } = await api.get('/analytics/company-wise');
    return data;
  },
};
