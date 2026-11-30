// Single axios instance. All API calls go through src/api/*, never directly from components.
import axios from 'axios';

export const TOKEN_KEY = 'smartonboard_token';
export const USER_KEY = 'smartonboard_user';

let baseURL = (import.meta.env.VITE_API_URL || 'https://hack-matrix-hackathon.onrender.com/api').trim().replace(/\/+$/, '');
if (!baseURL.endsWith('/api')) {
  baseURL += '/api';
}

const httpClient = axios.create({
  baseURL,
  timeout: 30000,
});

// Attach the JWT to every request.
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwrap { success, data } so callers get `data` directly.
// Turn every failure into an Error with a readable message + code.
httpClient.interceptors.response.use(
  (response) => response.data?.data,
  (error) => {
    const apiError = error.response?.data?.error;
    let message = apiError?.message || 'Something went wrong. Please try again.';
    if (!error.response) message = 'Cannot reach the server. Is the backend running?';

    const err = new Error(message);
    err.code = apiError?.code || 'NETWORK_ERROR';
    err.status = error.response?.status;

    // Session expired: clear it and go to login (but not while already on the login page).
    if (err.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

export default httpClient;
