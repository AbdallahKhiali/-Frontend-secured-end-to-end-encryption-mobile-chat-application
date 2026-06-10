import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../hooks/useAuth';
import { colors, spacing, radius, typography, shadow, TAB_BAR_SPACE } from '../theme';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import ScreenHeader from '../components/ScreenHeader';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const name = user?.displayName || user?.username || 'Moi';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Profil" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Avatar name={name} size={88} />
          <Text style={styles.name}>{name}</Text>
          {user?.phoneNumber ? <Text style={styles.phone}>{user.phoneNumber}</Text> : null}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>🔒</Text>
          <View style={styles.infoTextBlock}>
            <Text style={styles.infoTitle}>Chiffrement de bout en bout</Text>
            <Text style={styles.infoSub}>
              Tes messages sont protégés par le protocole Signal (X3DH + Double Ratchet).
            </Text>
          </View>
        </View>

        <View style={styles.logout}>
          <Button title="Se déconnecter" variant="outline" onPress={logout} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingBottom: TAB_BAR_SPACE },
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  name: { ...typography.title, color: colors.text, marginTop: spacing.lg },
  phone: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xxl,
  },
  infoIcon: { fontSize: 22, marginRight: spacing.md },
  infoTextBlock: { flex: 1 },
  infoTitle: { ...typography.bodyStrong, color: colors.primary },
  infoSub: { ...typography.subtle, color: colors.primary, opacity: 0.85, marginTop: 4, lineHeight: 19 },
  logout: { marginTop: spacing.sm },
});
