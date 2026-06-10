import apiClient from './client';

// Appels REST du module Contacts. Renvoient le payload `data` utile.

export async function searchUsersApi(q) {
  const res = await apiClient.get('/contacts/search', { params: { q } });
  return res.data.data.users; // [{ id, username, displayName, avatarUrl, isContact }]
}

export async function listContactsApi() {
  const res = await apiClient.get('/contacts');
  return res.data.data.contacts; // [{ id, alias, contactUser: {...} }]
}

export async function addContactApi({ contactUserId, alias }) {
  const res = await apiClient.post('/contacts', { contactUserId, alias });
  return res.data.data.contact;
}

export async function removeContactApi(contactId) {
  const res = await apiClient.delete(`/contacts/${contactId}`);
  return res.data.data; // { id }
}

/** Synchronise le carnet (hashs) -> ajout automatique des contacts sur l'app. */
export async function syncContactsApi(contacts) {
  const res = await apiClient.post('/contacts/sync', { contacts });
  return res.data.data; // { added, matched }
}
