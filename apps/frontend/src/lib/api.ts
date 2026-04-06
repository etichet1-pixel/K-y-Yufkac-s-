import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  },
);

export default api;

// API helpers
export const ordersApi = {
  getAll: (params?: any) => api.get('/orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
  update: (id: string, data: any) => api.put(`/orders/${id}`, data),
  updateStatus: (id: string, status: string) => api.put(`/orders/${id}/status`, { status }),
  cancel: (id: string) => api.delete(`/orders/${id}`),
  getTodayStats: () => api.get('/orders/stats/today'),
};

export const customersApi = {
  getAll: (params?: any) => api.get('/customers', { params }),
  getById: (id: string) => api.get(`/customers/${id}`),
  create: (data: any) => api.post('/customers', data),
  update: (id: string, data: any) => api.put(`/customers/${id}`, data),
  getStats: () => api.get('/customers/stats'),
  getTop: (limit?: number) => api.get('/customers/top', { params: { limit } }),
};

export const productsApi = {
  getAll: (activeOnly?: boolean) => api.get('/products', { params: { activeOnly } }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  remove: (id: string) => api.delete(`/products/${id}`),
  getLowStock: () => api.get('/products/low-stock'),
};

export const routesApi = {
  getAll: (params?: any) => api.get('/routes', { params }),
  getById: (id: string) => api.get(`/routes/${id}`),
  create: (data: any) => api.post('/routes', data),
  startRoute: (id: string) => api.put(`/routes/${id}/start`),
  completeStop: (routeId: string, stopId: string) => api.put(`/routes/${routeId}/stops/${stopId}/complete`),
  completeRoute: (id: string) => api.put(`/routes/${id}/complete`),
  getDirectionsUrl: (id: string) => api.get(`/routes/${id}/directions-url`),
};

export const financeApi = {
  getTransactions: (params?: any) => api.get('/finance/transactions', { params }),
  getDashboard: (period?: string) => api.get('/finance/dashboard', { params: { period } }),
  getMonthlyTrend: (months?: number) => api.get('/finance/monthly-trend', { params: { months } }),
  getDailyRevenue: (days?: number) => api.get('/finance/daily-revenue', { params: { days } }),
  getCategoryBreakdown: (params?: any) => api.get('/finance/category-breakdown', { params }),
  addTransaction: (data: any) => api.post('/finance/transactions', data),
};

export const productionApi = {
  getPlans: (params?: any) => api.get('/production/plans', { params }),
  generatePlan: (date: string) => api.post(`/production/plans/generate/${date}`),
  updateStatus: (id: string, status: string) => api.put(`/production/plans/${id}/status`, { status }),
  getStats: (days?: number) => api.get('/production/stats', { params: { days } }),
  getStocks: () => api.get('/production/stocks'),
  getLowStocks: () => api.get('/production/stocks/low'),
  updateStock: (id: string, quantity: number) => api.put(`/production/stocks/${id}`, { quantity }),
};

export const reportsApi = {
  getDashboard: () => api.get('/reports/dashboard'),
  getSales: (params?: any) => api.get('/reports/sales', { params }),
  getAiForecast: () => api.get('/reports/ai-forecast'),
};

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  getProfile: () => api.get('/auth/profile'),
};
