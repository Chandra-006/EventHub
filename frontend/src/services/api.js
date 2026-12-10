import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token to protected requests
api.interceptors.request.use((config) => {
  // The token is added centrally so protected pages do not repeat auth-header logic.
  const token = localStorage.getItem('eventhub_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
