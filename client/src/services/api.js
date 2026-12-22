import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const baseURL = rawApiUrl
  ? rawApiUrl.replace(/\/+$/, '')
  : 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vj_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAdminRoute = window.location.pathname.startsWith('/admin');
    const isLoginRoute = window.location.pathname.startsWith('/admin/login');
    if (error.response?.status === 401 && isAdminRoute && !isLoginRoute) {
      localStorage.removeItem('vj_admin_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginAdmin = (credentials) => api.post('/auth/login', credentials);
export const getAdminProfile = () => api.get('/auth/me');

// Site Settings
export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);

// Portfolio
export const getPortfolio = (params) => api.get('/portfolio', { params });
export const createPortfolioItem = (data) => api.post('/portfolio', data);
export const updatePortfolioItem = (id, data) => api.put(`/portfolio/${id}`, data);
export const deletePortfolioItem = (id) => api.delete(`/portfolio/${id}`);

// Contact Messages
export const submitContactMessage = (data) => api.post('/contact', data);
export const getContactMessages = () => api.get('/contact');
export const markMessageRead = (id) => api.patch(`/contact/${id}/read`);
export const deleteContactMessage = (id) => api.delete(`/contact/${id}`);

export default api;