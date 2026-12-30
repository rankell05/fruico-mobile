import { apiClient } from './client';

export const healthAPI = {
  check: async () => {
    const res = await apiClient.get('/health');
    return res.data;
  },
};

export const productAPI = {
  getAll: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const res = await apiClient.get('/products', { params: cleanParams });
    return res.data;
  },
  getById: async (id) => {
    const res = await apiClient.get(`/products/${id}`);
    return res.data;
  },
  create: async (productData) => {
    const res = await apiClient.post('/products', productData);
    return res.data;
  },
  update: async (id, productData) => {
    const res = await apiClient.put(`/products/${id}`, productData);
    return res.data;
  },
  delete: async (id) => {
    const res = await apiClient.delete(`/products/${id}`);
    return res.data;
  },
};

export const authAPI = {
  register: async (name, email, password) => {
    const res = await apiClient.post('/auth/register', { name, email, password });
    return res.data;
  },
  login: async (email, password) => {
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data;
  },
  getMe: async () => {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },
  getUsers: async () => {
    const res = await apiClient.get('/auth/users');
    return res.data;
  },
};

export const orderAPI = {
  create: async (orderData) => {
    const res = await apiClient.post('/orders', orderData);
    return res.data;
  },
  getAll: async () => {
    const res = await apiClient.get('/orders');
    return res.data;
  },
  getByRef: async (ref) => {
    const res = await apiClient.get(`/orders/${ref}`);
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await apiClient.put(`/orders/${id}`, { status });
    return res.data;
  },
};
