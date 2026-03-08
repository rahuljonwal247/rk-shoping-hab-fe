// src/lib/seller-api.ts
import { api } from './api';

export const sellerApi = {
  profile: () => api.get('/seller/profile'),
  updateProfile: (data: any) => api.put('/seller/profile', data),
  dashboard: () => api.get('/seller/dashboard'),
  revenueChart: (days = 30) => api.get('/seller/revenue-chart', { params: { days } }),
};
