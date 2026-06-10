import apiClient from './client';

// Distribution de prekeys (le serveur ne stocke que des clés PUBLIQUES).

/** Publie le bundle de l'utilisateur courant (identité + SPK + OPK). */
export async function publishBundleApi(bundle) {
  const res = await apiClient.post('/keys/bundle', bundle);
  return res.data.data;
}

/**
 * Récupère le bundle de prekeys d'un utilisateur pour initier une session.
 * Le serveur consomme (supprime) la one-time prekey renvoyée.
 */
export async function fetchBundleApi(userId) {
  const res = await apiClient.get(`/keys/${userId}/bundle`);
  return res.data.data; // { identityKey, registrationId, signedPreKey, oneTimePreKey|null }
}

/** Ajoute un nouveau lot de one-time prekeys (réapprovisionnement). */
export async function replenishOneTimeKeysApi(payload) {
  const res = await apiClient.post('/keys/onetime', payload);
  return res.data.data;
}

/** Nombre de one-time prekeys restantes côté serveur pour l'utilisateur. */
export async function oneTimeCountApi() {
  const res = await apiClient.get('/keys/me/count');
  return res.data.data; // { count }
}
