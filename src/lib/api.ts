// src/lib/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach access token
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = window.__accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor - silent token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: any) => void; reject: (v: any) => void }> = [];

function processQueue(error: any, token: string | null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh');
        const newToken = data.data?.accessToken;
        if (newToken && typeof window !== 'undefined') {
          window.__accessToken = newToken;
        }
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        if (typeof window !== 'undefined') {
          delete window.__accessToken;
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

declare global {
  interface Window {
    __accessToken?: string;
  }
}

// API helper functions
export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
};

export const productsApi = {
  list: (params?: any) => api.get('/products', { params }),
  getBySlug: (slug: string) => api.get(`/products/${slug}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  uploadImages: (id: string, formData: FormData) =>
    api.post(`/products/${id}/images`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteImage: (id: string, imgId: string) => api.delete(`/products/${id}/images/${imgId}`),
  myProducts: (params?: any) => api.get('/products/seller/my-products', { params }),
  approve: (id: string, approved: boolean) => api.put(`/products/${id}/approve`, { approved }),
};

export const ordersApi = {
  place: (data: any) => api.post('/orders', data),
  myOrders: (params?: any) => api.get('/orders', { params }),
  getOne: (id: string) => api.get(`/orders/${id}`),
  cancel: (id: string) => api.put(`/orders/${id}/cancel`),
  sellerOrders: (params?: any) => api.get('/orders/seller/orders', { params }),
  ship: (id: string, trackingNum: string) => api.put(`/orders/seller/${id}/ship`, { trackingNum }),
  adminOrders: (params?: any) => api.get('/orders/admin/orders', { params }),
  updateStatus: (id: string, status: string) => api.put(`/orders/admin/${id}/status`, { status }),
};

export const cartApi = {
  get: () => api.get('/cart'),
  addItem: (variantId: string, quantity: number) => api.post('/cart/items', { variantId, quantity }),
  updateItem: (itemId: string, quantity: number) => api.put(`/cart/items/${itemId}`, { quantity }),
  removeItem: (itemId: string) => api.delete(`/cart/items/${itemId}`),
  clear: () => api.delete('/cart'),
};

export const usersApi = {
  me: () => api.get('/users/me'),
  update: (data: any) => api.put('/users/me', data),
  changePassword: (data: any) => api.put('/users/me/password', data),
  addresses: () => api.get('/users/me/addresses'),
  addAddress: (data: any) => api.post('/users/me/addresses', data),
  updateAddress: (id: string, data: any) => api.put(`/users/me/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete(`/users/me/addresses/${id}`),
  wishlist: () => api.get('/users/me/wishlist'),
  toggleWishlist: (productId: string) => api.post('/users/me/wishlist', { productId }),
  notifications: (params?: any) => api.get('/users/me/notifications', { params }),
  markRead: (ids?: string[]) => api.put('/users/me/notifications/read', { ids }),
};

export const adminApi = {
  stats: () => api.get('/admin/dashboard/stats'),
  users: (params?: any) => api.get('/admin/users', { params }),
  updateUserStatus: (id: string, isActive: boolean) => api.put(`/admin/users/${id}/status`, { isActive }),
  categories: () => api.get('/admin/categories'),
  createCategory: (data: any) => api.post('/admin/categories', data),
  updateCategory: (id: string, data: any) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),
  disputes: (params?: any) => api.get('/admin/disputes', { params }),
  resolveDispute: (id: string, data: any) => api.put(`/admin/disputes/${id}`, data),
  revenueReport: (params?: any) => api.get('/admin/reports/revenue', { params }),
};

export const reviewsApi = {
  getProductReviews: (productId: string, params?: any) => api.get(`/reviews/product/${productId}`, { params }),
  create: (data: any) => api.post('/reviews', data),
  reply: (id: string, reply: string) => api.put(`/reviews/${id}/reply`, { reply }),
  delete: (id: string) => api.delete(`/reviews/${id}`),
};
