const API_BASE_URL = 'https://deck-supervisor-lawyer-benz.trycloudflare.com/api';

// Función helper para hacer requests
const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};

// Servicios para Vendedores
export const sellersAPI = {
  getAll: () => apiRequest('/sellers'),
  getById: (id) => apiRequest(`/sellers/${id}`),
  create: (sellerData) => apiRequest('/sellers', {
    method: 'POST',
    body: JSON.stringify(sellerData),
  }),
  update: (id, sellerData) => apiRequest(`/sellers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(sellerData),
  }),
  delete: (id) => apiRequest(`/sellers/${id}`, {
    method: 'DELETE',
  }),
};

// Servicios para Propiedades
export const propertiesAPI = {
  getAll: (includeSold = false) => 
    apiRequest(`/properties?include_sold=${includeSold}`),
  getById: (id) => apiRequest(`/properties/${id}`),
  create: (propertyData) => apiRequest('/properties', {
    method: 'POST',
    body: JSON.stringify(propertyData),
  }),
  update: (id, propertyData) => apiRequest(`/properties/${id}`, {
    method: 'PUT',
    body: JSON.stringify(propertyData),
  }),
  delete: (id) => apiRequest(`/properties/${id}`, {
    method: 'DELETE',
  }),
};

// Servicios para Contactos
export const contactsAPI = {
  getAll: () => apiRequest('/contacts'),
  getById: (id) => apiRequest(`/contacts/${id}`),
  create: (contactData) => apiRequest('/contacts', {
    method: 'POST',
    body: JSON.stringify(contactData),
  }),
  update: (id, contactData) => apiRequest(`/contacts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(contactData),
  }),
  delete: (id) => apiRequest(`/contacts/${id}`, {
    method: 'DELETE',
  }),
};

// Servicios para Ventas
export const salesAPI = {
  getAll: () => apiRequest('/sales'),
  getById: (id) => apiRequest(`/sales/${id}`),
  create: (saleData) => apiRequest('/sales', {
    method: 'POST',
    body: JSON.stringify(saleData),
  }),
  delete: (id) => apiRequest(`/sales/${id}`, {
    method: 'DELETE',
  }),
  getStats: (period = 'month') => 
    apiRequest(`/sales/stats?period=${period}`),
  getTrends: () => apiRequest('/sales/trends'),
};

// Servicios para Slack
export const slackAPI = {
  test: () => apiRequest('/slack/test', { method: 'POST' }),
  setWebhook: (webhookData) => apiRequest('/slack/webhook', {
    method: 'POST',
    body: JSON.stringify(webhookData),
  }),
  getConfig: () => apiRequest('/slack/config'),
};

// Health check
export const healthCheck = () => apiRequest('/health');


// Agrega esto a tu archivo api.js
export const usersAPI = {
  getAll: () => apiRequest('/users'),
  getById: (id) => apiRequest(`/users/${id}`),
  create: (userData) => apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  update: (id, userData) => apiRequest(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  }),
  delete: (id) => apiRequest(`/users/${id}`, {
    method: 'DELETE',
  }),
  updateLastLogin: (id) => apiRequest(`/users/${id}/update-login`, {
    method: 'POST',
  }),
};