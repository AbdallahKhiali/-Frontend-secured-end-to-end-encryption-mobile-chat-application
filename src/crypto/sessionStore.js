import { getRaw, setRaw, remove } from './storage';
import { serialize, deserialize } from './doubleRatchet';

// Persistance des sessions Double Ratchet, une par (utilisateur, conversation).
// L'état contient des clés privées de ratchet -> stockage sandbox app.

const sessionKey = (userId, conversationId) => `sig_session_${userId}_${conversationId}`;

export async function loadSession(userId, conversationId) {
  const raw = await getRaw(sessionKey(userId, conversationId));
  if (!raw) return null;
  return deserialize(raw);
}

export async function saveSession(userId, conversationId, state) {
  const json = await serialize(state);
  await setRaw(sessionKey(userId, conversationId), json);
}

export async function hasSession(userId, conversationId) {
  const raw = await getRaw(sessionKey(userId, conversationId));
  return !!raw;
}

export async function deleteSession(userId, conversationId) {
  await remove(sessionKey(userId, conversationId));
}
