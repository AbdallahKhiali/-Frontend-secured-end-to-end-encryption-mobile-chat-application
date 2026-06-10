import { io } from 'socket.io-client';

import { getSocketUrl } from '../utils/serverUrl';

// URL du serveur Socket.IO déduite de l'hôte Metro (robuste aux changements
// d'IP), avec replis env / app.json / localhost.
const socketUrl = getSocketUrl();

// Singleton de connexion. `autoConnect: false` : on connecte explicitement
// après le login, en injectant le JWT dans le handshake.
let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(socketUrl, {
      autoConnect: false,
      transports: ['websocket'],
    });
  }
  return socket;
}

/** Connecte le socket en passant le token JWT dans le handshake. */
export function connectSocket(token) {
  const s = getSocket();
  s.auth = { token };
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket) socket.disconnect();
}
