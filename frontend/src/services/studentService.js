import api from './api';

export const studentService = {
  getProfile: async () => {
    const { data } = await api.get('/students/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/students/profile', payload);
    return data;
  },
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    const { data } = await api.post('/students/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  downloadResumeBlob: async (studentId) => {
    const response = await api.get(`/students/resume/${studentId}`, {
      responseType: 'blob',
    });
    return response.data;
  },
  getDashboard: async () => {
    const { data } = await api.get('/students/dashboard');
    return data;
  },
  getAllStudents: async (params = {}) => {
    const { data } = await api.get('/students', { params });
    return data;
  },
  exportStudentsCsv: async (params = {}) => {
    const response = await api.get('/students/export/csv', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
  toggleStudentStatus: async (studentId, isActive) => {
    const { data } = await api.patch(`/students/${studentId}/status`, { isActive });
    return data;
  },
};
