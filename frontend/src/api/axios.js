import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('svs_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('svs_token');
        localStorage.removeItem('svs_user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      // Return the error message from backend if available
      return Promise.reject(error.response.data);
    }
    return Promise.reject(error);
  }
);

export default api;
