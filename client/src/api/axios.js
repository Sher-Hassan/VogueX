import axios from 'axios';

// Where the JWT is stored (see context/AuthContext.jsx)
export const TOKEN_KEY = 'voguex_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

// One axios instance for the whole app.
// baseURL is "/api" because Vite proxies /api to the Express server.
const api = axios.create({
  baseURL: '/api',
});

// Before every request, attach the JWT (if the user is signed in)
// as an "Authorization: Bearer <token>" header.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The error message sent by our API ({ message }) or a general fallback
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error.response?.data?.message || (error.response ? fallback : 'Cannot reach the server. Is it running?');

export default api;
