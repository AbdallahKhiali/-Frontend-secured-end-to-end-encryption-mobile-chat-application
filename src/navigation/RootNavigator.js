import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

import { useAuthStore } from '../store/authStore';
import { useSocketStore } from '../store/socketStore';
import { generateAndPublishBundle, replenishIfNeeded } from '../crypto/prekeys';
import AuthStack from './AuthStack';
import AppStack from './AppStack';

// Bascule AuthStack / AppStack selon l'état d'authentification,
// et gère le cycle de vie de la connexion temps réel.
export default function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const accessToken = useAuthStore((s) => s.accessToken);
  const userId = useAuthStore((s) => s.user?.id);
  const loadSession = useAuthStore((s) => s.loadSession);

  const connectSocket = useSocketStore((s) => s.connect);
  const disconnectSocket = useSocketStore((s) => s.disconnect);

  // Restaure la session persistée au démarrage.
  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Connecte / déconnecte le socket selon l'authentification.
  useEffect(() => {
    if (status === 'authenticated' && accessToken) {
      connectSocket(accessToken);
      return () => disconnectSocket();
    }
    return undefined;
  }, [status, accessToken, connectSocket, disconnectSocket]);

  // Publie le bundle de prekeys Signal (identité + signed prekey + one-time
  // prekeys) puis réapprovisionne si le stock serveur est bas.
  useEffect(() => {
    if (status === 'authenticated' && userId) {
      generateAndPublishBundle(userId)
        .then(() => replenishIfNeeded(userId))
        .catch(() => {});
    }
  }, [status, userId]);

  if (status === 'loading') {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return status === 'authenticated' ? <AppStack /> : <AuthStack />;
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
