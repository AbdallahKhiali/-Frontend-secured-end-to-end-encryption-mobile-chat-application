import apiClient from './client';

/** Statut de vérification (Safety Number) avec un pair. */
export async function getVerificationApi(userId) {
  const res = await apiClient.get(`/verifications/${userId}`);
  return res.data.data; // { verified, identityKey, verifiedAt }
}

/** Marque un pair comme vérifié (après comparaison du Safety Number). */
export async function setVerifiedApi(userId, identityKey) {
  const res = await apiClient.post(`/verifications/${userId}`, { identityKey });
  return res.data.data;
}

/** Annule la vérification d'un pair. */
export async function setUnverifiedApi(userId) {
  const res = await apiClient.delete(`/verifications/${userId}`);
  return res.data.data;
}

/** Lit l'identity key d'un utilisateur (sans consommer de one-time prekey). */
export async function getIdentityApi(userId) {
  const res = await apiClient.get(`/keys/${userId}/identity`);
  return res.data.data; // { userId, identityKey, registrationId }
}
