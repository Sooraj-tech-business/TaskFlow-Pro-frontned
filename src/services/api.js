import axios from 'axios';

const API_URL = 'http://65.0.87.184/app5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const companyAPI = {
  create: (companyData) => api.post('/companies', companyData),
  getAll: () => api.get('/companies'),
  join: (inviteCode) => api.post('/companies/join', { inviteCode }),
  inviteUser: (companyId, email) => api.post(`/companies/${companyId}/invite-user`, { email }),
  updateMember: (companyId, memberId, data) => api.put(`/companies/${companyId}/members/${memberId}`, data),
  removeMember: (companyId, memberId) => api.delete(`/companies/${companyId}/members/${memberId}`),
};

export const taskAPI = {
  create: (taskData) => api.post('/tasks', taskData),
  getByCompany: (companyId) => api.get(`/tasks/company/${companyId}`),
  update: (taskId, taskData) => api.put(`/tasks/${taskId}`, taskData),
  delete: (taskId) => api.delete(`/tasks/${taskId}`),
};

export const analyticsAPI = {
  getCompanyAnalytics: (companyId) => api.get(`/analytics/company/${companyId}`),
};

export default api;
