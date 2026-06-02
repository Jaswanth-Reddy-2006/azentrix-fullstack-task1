import axios from 'axios';

// Base URL points to Express backend (fallback to port 5000 in local dev)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject bearer JWT token into all protected requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('aura_budget_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
