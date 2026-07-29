/**
 * services/contactService.js
 * Axios-based API calls to the backend
 */

import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: `${API_BASE}/contacts`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Response interceptor – unwrap or throw ────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.errors?.[0]?.message ||
      error.message ||
      'Something went wrong';
    const err = new Error(message);
    err.status = error.response?.status;
    err.data = error.response?.data;
    return Promise.reject(err);
  }
);

// ── API Methods ───────────────────────────────────────────────────────────────

/**
 * Fetch contacts list with optional query params
 */
export const getContacts = (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
  );
  return api.get('/', { params: cleanParams });
};

/** Get dashboard statistics */
export const getStats = () => api.get('/stats');

/**
 * Search contacts
 */
export const searchContacts = (q, params = {}) =>
  api.get('/search', { params: { q, ...params } });

/** Get single contact */
export const getContactById = (id) => api.get(`/${id}`);

/**
 * Create a new contact (supports multipart for avatar)
 */
export const createContact = (data) => {
  if (data instanceof FormData) {
    return api.post('/', data, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
  return api.post('/', data);
};

/**
 * Update a contact
 */
export const updateContact = (id, data) => {
  if (data instanceof FormData) {
    return api.put(`/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
  return api.put(`/${id}`, data);
};

/** Delete a contact */
export const deleteContact = (id) => api.delete(`/${id}`);

/** Toggle favorite */
export const toggleFavorite = (id) => api.patch(`/${id}/favorite`);

/** Export contacts as CSV – returns blob */
export const exportContacts = () =>
  axios.get(`${API_BASE}/contacts/export`, { responseType: 'blob' });

/**
 * Import contacts from CSV file
 */
export const importContacts = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
