const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Helper for making authenticated or unauthenticated requests to the Fruico REST API
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('fruico_jwt_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// Product API methods
export const productAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/products${query ? `?${query}` : ''}`);
  },
  getById: (id) => apiRequest(`/products/${id}`),
  create: (productData) =>
    apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    }),
  update: (id, productData) =>
    apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData)
    }),
  delete: (id) =>
    apiRequest(`/products/${id}`, {
      method: 'DELETE'
    })
};

// Auth API methods
export const authAPI = {
  register: (name, email, password) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    }),
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  getMe: () => apiRequest('/auth/me'),
  getUsers: () => apiRequest('/auth/users'),
  logout: () => {
    localStorage.removeItem('fruico_jwt_token');
    localStorage.removeItem('fruico_user');
  }
};

// Order API methods
export const orderAPI = {
  create: (orderData) =>
    apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    }),
  getAll: () => apiRequest('/orders'),
  getByRef: (ref) => apiRequest(`/orders/${ref}`),
  updateStatus: (id, status) =>
    apiRequest(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }),
  delete: (id) =>
    apiRequest(`/orders/${id}`, {
      method: 'DELETE'
    })
};
