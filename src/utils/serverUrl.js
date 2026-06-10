import Constants from 'expo-constants';

// Résolution de l'URL du serveur (API + Socket.IO).
//
// En développement (Expo Go), on déduit l'hôte depuis le bundler Metro
// (`hostUri`, ex: "192.168.0.185:8081") : c'est, par construction, l'IP
// exacte du PC que le téléphone a déjà jointe pour charger l'app. L'API
// tourne sur la même machine (port 4000), donc joignable elle aussi —
// quelle que soit l'IP du moment (plus besoin d'éditer .env à chaque
// changement de réseau).
const SERVER_PORT = 4000;

function metroHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';
  // hostUri ressemble à "192.168.0.185:8081" -> on garde l'hôte.
  const host = String(hostUri).split(':')[0];
  return host && host !== 'localhost' ? host : null;
}

/** URL de base du serveur ("http://<host>:4000"). */
export function getServerUrl() {
  const host = metroHost();
  if (host) return `http://${host}:${SERVER_PORT}`;

  // Replis : variable d'env explicite, puis app.json -> extra, puis localhost.
  return (
    process.env.EXPO_PUBLIC_API_URL ||
    Constants.expoConfig?.extra?.apiUrl ||
    `http://localhost:${SERVER_PORT}`
  );
}

/** URL de l'API REST ("http://<host>:4000/api/v1"). */
export function getApiBaseUrl() {
  return `${getServerUrl()}/api/v1`;
}

/** URL du serveur Socket.IO ("http://<host>:4000"). */
export function getSocketUrl() {
  // Priorité à une éventuelle URL socket explicite, sinon hôte auto.
  return process.env.EXPO_PUBLIC_SOCKET_URL && !metroHost()
    ? process.env.EXPO_PUBLIC_SOCKET_URL
    : getServerUrl();
}
