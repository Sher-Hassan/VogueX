import axios from 'axios';

// One axios instance for the whole app.
// baseURL is "/api" because Vite proxies /api to the Express server.
const api = axios.create({
  baseURL: '/api',
});

// Before every request, attach the JWT (if the user is signed in)
// as an "Authorization: Bearer <token>" header.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('voguex_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
