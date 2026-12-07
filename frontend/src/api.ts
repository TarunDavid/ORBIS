import axios from 'axios';
import { PLATFORM_API_PREFIXES, clearPlatformProfile, getPlatformProfile, isPlatformRoute } from './lib/platformAuth';

const api = axios.create({
  baseURL: `http://${window.location.hostname || 'localhost'}:8000/api/`,
  withCredentials: true,
});

// If the competency-platform session has expired (e.g. server restarted),
// drop the stale local profile and send the user back to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = (error?.config?.url || '').replace(/^\/+/, '');
    const isPlatformCall = PLATFORM_API_PREFIXES.some((p) => url.startsWith(p));
    if (status === 401 && isPlatformCall && getPlatformProfile()) {
      clearPlatformProfile();
      if (isPlatformRoute(window.location.pathname)) {
        window.location.assign(`/login`);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
