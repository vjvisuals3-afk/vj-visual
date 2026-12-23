import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const baseURL = rawApiUrl
  ? rawApiUrl.replace(/\/+$/, '')
  : 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
});

const isCustomerRequest = (url = '') => url.startsWith('/user');
const isPublicAuthRequest = (url = '') =>
  url === '/auth/login' || url === '/user/login' || url === '/user/register';

api.interceptors.request.use((config) => {
  const url = config.url || '';

  // Let browser/Axios set multipart boundary automatically for FormData uploads
  if (config.data instanceof FormData) {
    if (config.headers?.delete) {
      config.headers.delete('Content-Type');
    } else if (config.headers) {
      delete config.headers['Content-Type'];
    }
  } else if (config.data !== undefined && config.data !== null && !config.headers?.['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }

  if (isPublicAuthRequest(url) || config.headers?.Authorization) {
    return config;
  }

  // Strictly isolate tokens: never fall back to admin token on customer routes or vice versa
  if (isCustomerRequest(url)) {
    const customerToken = localStorage.getItem('token');
    if (customerToken) {
      config.headers.Authorization = `Bearer ${customerToken}`;
    }
  } else {
    const adminToken = localStorage.getItem('vj_admin_token');
    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const path = window.location.pathname;
    const isAdminRoute = path.startsWith('/admin');
    const isAdminLogin = path.startsWith('/admin/login');
    const isDashboardRoute = path.startsWith('/dashboard');

    if (status === 401 && isAdminRoute && !isAdminLogin) {
      localStorage.removeItem('vj_admin_token');
      window.location.href = '/admin/login';
    } else if (status === 401 && isDashboardRoute) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// Admin Auth
export const loginAdmin = (credentials) => api.post('/auth/login', credentials);
export const getAdminProfile = () => api.get('/auth/me');

// Site Settings
export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);

// Categories
export const getCategories = (params) => api.get('/categories', { params });
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id, data) => api.delete(`/categories/${id}`, { data });

// Portfolio (supports FormData uploads with progress callback)
export const getPortfolio = (params) => api.get('/portfolio', { params });
export const createPortfolioItem = (data, onUploadProgress) =>
  api.post('/portfolio', data, {
    onUploadProgress,
  });
export const updatePortfolioItem = (id, data, onUploadProgress) =>
  api.put(`/portfolio/${id}`, data, {
    onUploadProgress,
  });
export const deletePortfolioItem = (id) => api.delete(`/portfolio/${id}`);

// Contact Messages
export const submitContactMessage = (data) => api.post('/contact', data);
export const getContactMessages = () => api.get('/contact');
export const markMessageRead = (id) => api.patch(`/contact/${id}/read`);
export const deleteContactMessage = (id) => api.delete(`/contact/${id}`);

// Customer Auth & Dashboard (strictly uses localStorage 'token', never 'vj_admin_token')
const customerAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const loginCustomer = (credentials) => api.post('/user/login', credentials);
export const registerCustomer = (data) => api.post('/user/register', data);
export const getCustomerProfile = () =>
  api.get('/user/me', { headers: customerAuthHeaders() });
export const getUserDashboard = (query = '') =>
  api.get('/user/dashboard', {
    params: query ? { q: query } : undefined,
    headers: customerAuthHeaders(),
  });
export const markUserNotificationsRead = () =>
  api.patch('/user/notifications/read', null, {
    headers: customerAuthHeaders(),
  });

export default api;
