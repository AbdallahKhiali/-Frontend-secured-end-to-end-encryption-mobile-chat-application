import { create } from 'zustand';

import { getSocket, connectSocket, disconnectSocket } from '../socket/socketClient';

/**
 * État de la connexion temps réel + présence des utilisateurs.
 * status: 'disconnected' | 'connecting' | 'connected'
 * onlineUsers: { [userId]: true }
 */
export const useSocketStore = create((set, get) => ({
  status: 'disconnected',
  onlineUsers: {},

  /** Ouvre la connexion et branche les écouteurs globaux (présence). */
  connect: (token) => {
    if (get().status !== 'disconnected') return;
    const socket = connectSocket(token);
    set({ status: 'connecting' });

    // Écouteurs idempotents (off avant on).
    socket.off('connect').on('connect', () => set({ status: 'connected' }));
    socket.off('disconnect').on('disconnect', () => set({ status: 'disconnected' }));

    socket
      .off('presence:list')
      .on('presence:list', ({ online }) => {
        const map = {};
        (online || []).forEach((id) => {
          map[id] = true;
        });
        set({ onlineUsers: map });
      });

    socket
      .off('presence:update')
      .on('presence:update', ({ userId, status }) => {
        set((s) => {
          const next = { ...s.onlineUsers };
          if (status === 'online') next[userId] = true;
          else delete next[userId];
          return { onlineUsers: next };
        });
      });
  },

  /** Ferme la connexion et réinitialise la présence. */
  disconnect: () => {
    const socket = getSocket();
    socket.off('connect');
    socket.off('disconnect');
    socket.off('presence:list');
    socket.off('presence:update');
    disconnectSocket();
    set({ status: 'disconnected', onlineUsers: {} });
  },

  isOnline: (userId) => !!get().onlineUsers[userId],
}));
