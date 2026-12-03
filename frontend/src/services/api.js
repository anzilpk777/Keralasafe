import axios from 'axios';

// Create Axios Instance
// Note: We use relative URLs, since Vite proxy will forward '/api' to 'http://localhost:5000'
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiry / unauthenticated responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear local storage & redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

// Users endpoints
export const userAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
};

// Disaster Alerts endpoints
export const alertAPI = {
  createAlert: (alertData) => api.post('/alerts', alertData),
  getAlerts: (params) => api.get('/alerts', { params }),
  getAlertById: (id) => api.get(`/alerts/${id}`),
  updateAlert: (id, alertData) => api.put(`/alerts/${id}`, alertData),
  deleteAlert: (id) => api.delete(`/alerts/${id}`),
};

// SOS Requests endpoints
export const sosAPI = {
  createSOS: (sosData) => api.post('/sos', sosData),
  getAllSOS: (params) => api.get('/sos', { params }),
  getMySOS: () => api.get('/sos/my'),
  getSOSById: (id) => api.get(`/sos/${id}`),
  updateSOSStatus: (id, statusData) => api.put(`/sos/${id}/status`, statusData),
  assignSOS: (id, assignmentData) => api.put(`/sos/${id}/assign`, assignmentData),
  deleteSOS: (id) => api.delete(`/sos/${id}`),
};

// Relief Camps endpoints
export const campAPI = {
  createCamp: (campData) => api.post('/camps', campData),
  getCamps: (params) => api.get('/camps', { params }),
  getCampById: (id) => api.get(`/camps/${id}`),
  updateCamp: (id, campData) => api.put(`/camps/${id}`, campData),
  deleteCamp: (id) => api.delete(`/camps/${id}`),
};

// Volunteers endpoints
export const volunteerAPI = {
  createVolunteerProfile: (profileData) => api.post('/volunteers', profileData),
  getVolunteers: (params) => api.get('/volunteers', { params }),
  getVolunteerById: (id) => api.get(`/volunteers/${id}`),
  updateVolunteerProfile: (id, profileData) => api.put(`/volunteers/${id}`, profileData),
};

// Dashboard endpoints
export const dashboardAPI = {
  getAdminDashboard: () => api.get('/dashboard/admin'),
};

// Weather endpoints
export const weatherAPI = {
  getWeather: (district) => api.get(`/weather/${district}`),
};

export default api;
