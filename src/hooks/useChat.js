import { useEffect, useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchMessagesApi } from '../api/conversations.api';
import { getSocket } from '../socket/socketClient';
import { useAuthStore } from '../store/authStore';
import { encryptForConversation, decryptEnvelope } from '../crypto/messaging';
import {
  loadMessages,
  addMessage,
  patchMessage,
  getCursor,
  setCursor,
} from '../crypto/messageStore';

function makeTempId() {
  return `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Conversation chiffrée via Signal Protocol (X3DH + Double Ratchet).
 * - Le cache LOCAL (clair) est la source de vérité pour l'UI : chaque message
 *   ne se déchiffre qu'une fois.
 * - Le serveur ne transporte que des enveloppes chiffrées.
 */
export function useChat(conversationId, peerUserId) {
  const queryClient = useQueryClient();
  const meId = useAuthStore((s) => s.user?.id);
  const key = ['messages', conversationId];
  const [syncing, setSyncing] = useState(true);

  // Source UI = cache local en clair.
  const query = useQuery({
    queryKey: key,
    queryFn: () => loadMessages(meId, conversationId),
    enabled: !!meId,
  });

  const refreshFromLocal = useCallback(
    async (next) => {
      const list = next || (await loadMessages(meId, conversationId));
      queryClient.setQueryData(key, list);
    },
    [queryClient, meId, conversationId] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Traite une enveloppe entrante (déchiffre + range en local).
  const ingest = useCallback(
    async (env) => {
      if (env.sender?.id === meId) return; // nos propres messages sont déjà en local
      try {
        const text = await decryptEnvelope(meId, conversationId, env);
        const next = await addMessage(meId, conversationId, {
          id: env.id,
          body: text,
          sender: { id: env.sender?.id },
          status: 'read',
          createdAt: env.createdAt,
        });
        await setCursor(meId, conversationId, env.createdAt);
        await refreshFromLocal(next);
      } catch (_err) {
        await addMessage(meId, conversationId, {
          id: env.id,
          body: '🔒 message illisible',
          sender: { id: env.sender?.id },
          status: 'read',
          createdAt: env.createdAt,
        });
        await refreshFromLocal();
      }
    },
    [meId, conversationId, refreshFromLocal]
  );

  // Synchronisation du backlog serveur (messages reçus hors-ligne), en ordre.
  useEffect(() => {
    let active = true;
    (async () => {
      if (!meId) return;
      setSyncing(true);
      await refreshFromLocal(); // affiche le local tout de suite
      try {
        const cursor = await getCursor(meId, conversationId);
        const { messages } = await fetchMessagesApi(conversationId); // récent -> ancien
        const local = await loadMessages(meId, conversationId);
        const known = new Set(local.map((m) => m.id));
        // Traiter en ordre chronologique, uniquement les nouveaux des autres.
        const backlog = messages
          .filter((m) => m.sender?.id !== meId && !known.has(m.id))
          .filter((m) => !cursor || m.createdAt > cursor)
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        for (const env of backlog) {
          if (!active) return;
          await ingest(env); // séquentiel : le ratchet exige l'ordre
        }
      } catch (_err) {
        // hors-ligne : on garde le local
      } finally {
        if (active) setSyncing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [conversationId, meId, ingest, refreshFromLocal]);

  // Temps réel.
  useEffect(() => {
    if (!meId) return undefined;
    const socket = getSocket();
    socket.emit('conversation:join', { conversationId });

    const onNew = ({ message }) => {
      if (message.conversation !== conversationId) return;
      ingest(message).then(() => {
        socket.emit('message:read', { conversationId, messageIds: [message.id] });
      });
    };
    const onDelivered = async ({ conversationId: cid, messageId, status }) => {
      if (cid !== conversationId) return;
      const next = await patchMessage(meId, conversationId, (m) => m.id === messageId, { status });
      await refreshFromLocal(next);
    };
    const onRead = async ({ conversationId: cid, by }) => {
      if (cid !== conversationId || by === meId) return;
      const next = await patchMessage(meId, conversationId, (m) => m.sender?.id === meId, {
        status: 'read',
      });
      await refreshFromLocal(next);
    };

    socket.on('message:new', onNew);
    socket.on('message:delivered', onDelivered);
    socket.on('message:read', onRead);
    return () => {
      socket.emit('conversation:leave', { conversationId });
      socket.off('message:new', onNew);
      socket.off('message:delivered', onDelivered);
      socket.off('message:read', onRead);
    };
  }, [conversationId, meId, ingest, refreshFromLocal]);

  // Envoi : optimistic -> chiffrement -> emit -> réconciliation.
  const sendMessage = useCallback(
    async (body) => {
      const text = (body || '').trim();
      if (!text) return;
      const socket = getSocket();
      const clientTempId = makeTempId();

      let next = await addMessage(meId, conversationId, {
        id: clientTempId,
        clientTempId,
        body: text,
        sender: { id: meId },
        status: 'sending',
        createdAt: new Date().toISOString(),
      });
      await refreshFromLocal(next);

      try {
        const env = await encryptForConversation(meId, conversationId, peerUserId, text);
        socket.emit(
          'message:send',
          { conversationId, clientTempId, ...env },
          async (resp) => {
            if (resp?.ok) {
              next = await patchMessage(
                meId,
                conversationId,
                (m) => m.clientTempId === clientTempId,
                { id: resp.message.id, status: resp.message.status || 'sent' }
              );
            } else {
              next = await patchMessage(
                meId,
                conversationId,
                (m) => m.clientTempId === clientTempId,
                { status: 'failed' }
              );
            }
            await refreshFromLocal(next);
          }
        );
      } catch (_err) {
        next = await patchMessage(
          meId,
          conversationId,
          (m) => m.clientTempId === clientTempId,
          { status: 'failed' }
        );
        await refreshFromLocal(next);
      }
    },
    [meId, conversationId, peerUserId, refreshFromLocal]
  );

  return {
    messages: query.data || [],
    isLoading: query.isLoading && syncing,
    isError: query.isError,
    syncing,
    sendMessage,
  };
}
