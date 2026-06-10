import { getJSON, setJSON } from './storage';

// Cache LOCAL des messages en clair, par (utilisateur, conversation).
// Indispensable avec le Double Ratchet : chaque message ne se déchiffre
// qu'une seule fois (forward secrecy). Le clair n'est jamais envoyé au serveur.
// Stocké newest-first pour coller à la FlatList inversée.

const msgsKey = (userId, conversationId) => `sig_msgs_${userId}_${conversationId}`;
const cursorKey = (userId, conversationId) => `sig_cursor_${userId}_${conversationId}`;

export async function loadMessages(userId, conversationId) {
  return (await getJSON(msgsKey(userId, conversationId), [])) || [];
}

export async function saveMessages(userId, conversationId, messages) {
  await setJSON(msgsKey(userId, conversationId), messages);
}

/** Ajoute un message en tête (le plus récent), en évitant les doublons. */
export async function addMessage(userId, conversationId, message) {
  const list = await loadMessages(userId, conversationId);
  if (message.id && list.some((m) => m.id === message.id)) return list;
  const next = [message, ...list];
  await saveMessages(userId, conversationId, next);
  return next;
}

export async function patchMessage(userId, conversationId, matchFn, patch) {
  const list = await loadMessages(userId, conversationId);
  const next = list.map((m) => (matchFn(m) ? { ...m, ...patch } : m));
  await saveMessages(userId, conversationId, next);
  return next;
}

// Curseur du dernier message serveur déjà traité (déchiffré) -> évite de
// re-déchiffrer (impossible) les messages déjà consommés.
export async function getCursor(userId, conversationId) {
  return getJSON(cursorKey(userId, conversationId), null);
}
export async function setCursor(userId, conversationId, createdAt) {
  await setJSON(cursorKey(userId, conversationId), createdAt);
}
