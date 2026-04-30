import axios from 'axios';

export const BASE_URL = '/api'


const api = axios.create({ baseURL: BASE_URL });

// Attach advocate or admin token on every request
api.interceptors.request.use((config) => {
  const isAdminRoute = config.url?.startsWith('/admin');
  const token = isAdminRoute
    ? localStorage.getItem('admin_token')
    : localStorage.getItem('advocate_token');
  if (token) config.headers.Authorization = ` ${token}`;
  return config;
});

// On 401 — clear stale token and redirect to login (only if not already on a public page)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const authHeader = err.config?.headers?.Authorization;
      const currentPath = window.location.pathname;
      const isAdminRoute = err.config?.url?.startsWith('/admin');
      // if (authHeader) {
      //   if (isAdminRoute) {
      //     localStorage.removeItem('admin_token');
      //     if (currentPath !== '/admin/login') window.location.href = '/admin/login';
      //   } else {
      //     localStorage.removeItem('advocate_token');
      //     if (currentPath !== '/login' && currentPath !== '/verify' && currentPath !== '/register') {
      //       window.location.href = '/login';
      //     }
      //   }
      // }
    }
    return Promise.reject(err);
  }
);

export default api;
