import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
    }
    return Promise.reject(err);
  },
);

export default api;

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getProfile: () => api.get('/auth/profile'),
};

export const ordersApi = {
  getAll: (params?: any) => api.get('/orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
  updateStatus: (id: string, status: string) =>
    api.put(`/orders/${id}/status`, { status }),
  getTodayStats: () => api.get('/orders/stats/today'),
};

export const routesApi = {
  getAll: (params?: any) => api.get('/routes', { params }),
  getById: (id: string) => api.get(`/routes/${id}`),
  create: (data: any) => api.post('/routes', data),
  startRoute: (id: string) => api.put(`/routes/${id}/start`),
  completeStop: (routeId: string, stopId: string) =>
    api.put(`/routes/${routeId}/stops/${stopId}/complete`),
  completeRoute: (id: string) => api.put(`/routes/${id}/complete`),
  getDirectionsUrl: (id: string) => api.get(`/routes/${id}/directions-url`),
};

export const customersApi = {
  getAll: (params?: any) => api.get('/customers', { params }),
  create: (data: any) => api.post('/customers', data),
  update: (id: string, data: any) => api.put(`/customers/${id}`, data),
};

export const productionApi = {
  getPlans: (params?: any) => api.get('/production/plans', { params }),
  generatePlan: (date: string) =>
    api.post(`/production/plans/generate/${date}`),
  updateStatus: (id: string, status: string) =>
    api.put(`/production/plans/${id}/status`, { status }),
  getStocks: () => api.get('/production/stocks'),
  getLowStocks: () => api.get('/production/stocks/low'),
};

export const reportsApi = {
  getDashboard: () => api.get('/reports/dashboard'),
  getAiForecast: () => api.get('/reports/ai-forecast'),
};

export const financeApi = {
  getDashboard: (period?: string) =>
    api.get('/finance/dashboard', { params: { period } }),
  getMonthlyTrend: () => api.get('/finance/monthly-trend'),
  addTransaction: (data: any) => api.post('/finance/transactions', data),
};

export const productsApi = {
  getAll: () => api.get('/products'),
  getLowStock: () => api.get('/products/low-stock'),
};
