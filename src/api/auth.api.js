import apiClient from './client';

// Appels REST du module Authentication. Renvoient directement le payload
// `data` de l'enveloppe { data, error }.

export async function registerApi(payload) {
  const res = await apiClient.post('/auth/register', payload);
  return res.data.data; // { user, accessToken, refreshToken }
}

export async function loginApi(payload) {
  const res = await apiClient.post('/auth/login', payload);
  return res.data.data; // { user, accessToken, refreshToken }
}

export async function refreshApi(refreshToken) {
  const res = await apiClient.post('/auth/refresh', { refreshToken });
  return res.data.data; // { user, accessToken, refreshToken }
}

export async function logoutApi(refreshToken) {
  const res = await apiClient.post('/auth/logout', { refreshToken });
  return res.data.data;
}

export async function meApi() {
  const res = await apiClient.get('/auth/me');
  return res.data.data.user;
}
