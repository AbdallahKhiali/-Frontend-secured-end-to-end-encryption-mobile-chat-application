import { getRandomValues as expoGetRandomValues } from 'expo-crypto';

// libsodium a besoin d'une source d'aléa sécurisée via l'API Web Crypto
// (crypto.getRandomValues), absente du moteur Hermes. On la polyfille avec
// expo-crypto (inclus dans Expo Go). Doit être importé AVANT tout appel crypto.
if (typeof global.crypto !== 'object') {
  // eslint-disable-next-line no-global-assign
  global.crypto = {};
}

if (typeof global.crypto.getRandomValues !== 'function') {
  global.crypto.getRandomValues = (typedArray) => expoGetRandomValues(typedArray);
}
