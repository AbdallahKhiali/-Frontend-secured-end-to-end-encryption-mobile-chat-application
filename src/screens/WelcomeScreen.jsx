import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, radius, typography } from '../theme';
import Button from '../components/Button';

/**
 * Écran d'accueil / onboarding affiché avant Login et Register.
 * Purement présentiel : aucune logique métier.
 */
export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.illustration}>
          <Text style={styles.illustrationEmoji}>🔒</Text>
        </View>

        <Text style={styles.brand}>SecureChat</Text>

        <Text style={styles.headline}>Des conversations Privées , secured by design</Text>
        <Text style={styles.description}>
          Discuter avec confiance en utilisant end-to-end encryption et une protection moderne privé
          {/* Chat with confidence using end-to-end encryption and modern privacy protection. */}
        </Text>
      </View>

      <View style={styles.actions}>
        {/* <Button title="Get Started" onPress={() => navigation.navigate('Register')} /> */}
        <Button title="Commencer L'experience" onPress={() => navigation.navigate('Register')} />
        <View style={{ height: spacing.sm }} />
        <Button
          // title="I already have an account"
          title="J'ai deja un compte"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  illustration: {
    width: 140,
    height: 140,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  illustrationEmoji: { fontSize: 64 },
  brand: {
    ...typography.h2,
    color: colors.primary,
    letterSpacing: 0.5,
    marginBottom: spacing.xxl,
  },
  headline: {
    ...typography.largeTitle,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: spacing.md,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 23,
    maxWidth: 320,
  },
  actions: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
});
