import AsyncStorage from '@react-native-async-storage/async-storage';

// Stockage local (sandbox app) pour les données volumineuses : one-time
// prekeys privées, état des sessions ratchet. Les secrets longs critiques
// (identité) restent dans le stockage sécurisé (utils/secureStore).

export async function getJSON(key, fallback = null) {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

export async function setJSON(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getRaw(key) {
  return AsyncStorage.getItem(key);
}

export async function setRaw(key, value) {
  await AsyncStorage.setItem(key, value);
}

export async function remove(key) {
  await AsyncStorage.removeItem(key);
}
