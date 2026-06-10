import * as SecureStore from 'expo-secure-store';

// Stockage sécurisé (Keychain iOS / Keystore Android) pour les tokens.
// C'est ici que vivront les clés privées lors du passage à l'E2EE.

export async function saveItem(key, value) {
  await SecureStore.setItemAsync(key, value);
}

export async function getItem(key) {
  return SecureStore.getItemAsync(key);
}

export async function deleteItem(key) {
  await SecureStore.deleteItemAsync(key);
}
