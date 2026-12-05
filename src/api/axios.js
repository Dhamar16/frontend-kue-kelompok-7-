import axios from 'axios';

const currentHost = window.location.hostname || '127.0.0.1';
const apiBaseUrl = import.meta.env.VITE_API_URL || `http://${currentHost}:8000/api`;

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;