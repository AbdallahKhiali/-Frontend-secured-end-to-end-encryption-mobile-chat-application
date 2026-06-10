import apiClient from './client';

// Appels REST des conversations / historique des messages.

export async function listConversationsApi() {
  const res = await apiClient.get('/conversations');
  return res.data.data.conversations;
}

/** Récupère (ou crée) la conversation directe avec un utilisateur. */
export async function openConversationApi(userId) {
  const res = await apiClient.post('/conversations', { userId });
  return res.data.data.conversation;
}

/** Historique paginé : renvoie { messages, nextCursor }. */
export async function fetchMessagesApi(conversationId, cursor) {
  const res = await apiClient.get(`/conversations/${conversationId}/messages`, {
    params: cursor ? { cursor } : {},
  });
  return res.data.data; // { messages, nextCursor }
}
