import axios from 'axios';

const TOKEN_KEY = 'favour_ai_token';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);

const resolveApiBaseUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (import.meta.env.PROD && (!configured || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(configured))) {
    return '/api/v1';
  }
  return configured || '/api/v1';
};

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const data = error.response.data;
      if (data && typeof data === 'object' && (data.message || data.errors)) {
        return Promise.reject(data);
      }
      return Promise.reject({
        message: `Request failed (${error.response.status}). Please try again.`,
      });
    }
    return Promise.reject({
      message: 'Unable to reach the server. Please check your connection and try again.',
    });
  },
);
