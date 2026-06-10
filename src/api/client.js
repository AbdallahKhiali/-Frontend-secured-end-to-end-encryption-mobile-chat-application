import axios from 'axios';

import { useAuthStore } from '../store/authStore';
import { getApiBaseUrl } from '../utils/serverUrl';

// URL de l'API déduite automatiquement de l'hôte Metro (robuste aux
// changements d'IP réseau), avec replis env / app.json / localhost.
const baseURL = getApiBaseUrl();

// Instance axios partagée par toute l'app.
const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// --- Intercepteur de requête : injecte le Bearer token ---
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Intercepteur de réponse : refresh automatique sur 401 ---
// Une seule requête de refresh à la fois (les autres attendent son résultat).
let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    const isAuthRoute = original?.url?.includes('/auth/');

    if (status === 401 && !original._retry && !isAuthRoute) {
      original._retry = true;
      const { getRefreshToken, updateTokens, clearSession } = useAuthStore.getState();
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        await clearSession();
        return Promise.reject(error);
      }

      try {
        // Refresh via une instance axios "nue" pour éviter la boucle d'intercepteurs.
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${baseURL}/auth/refresh`, { refreshToken })
            .then((res) => res.data.data)
            .finally(() => {
              refreshPromise = null;
            });
        }

        const data = await refreshPromise;
        await updateTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });

        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(original);
      } catch (refreshErr) {
        await clearSession();
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
