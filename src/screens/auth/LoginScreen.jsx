import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../hooks/useAuth';
import { normalizePhone } from '../../utils/phone';
import { colors, spacing, radius, typography } from '../../theme';
import Button from '../../components/Button';

export default function LoginScreen({ navigation }) {
  const { login, isLoggingIn, loginError } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState(null);

  const canSubmit = phone.trim().length > 0 && password.length > 0 && !isLoggingIn;

  const handleSubmit = async () => {
    setLocalError(null);
    const phoneNumber = normalizePhone(phone);
    if (!phoneNumber) {
      setLocalError('Numéro invalide. Format international, ex : +48612345678');
      return;
    }
    try {
      await login({ phoneNumber, password });
    } catch (_err) {
      // erreur exposée via loginError
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.inner}>
          <View style={styles.logo}>
            <Text style={styles.logoEmoji}>🔒</Text>
          </View>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Connecte-toi pour retrouver tes conversations</Text>

          <View style={styles.form}>
            <Text style={styles.label}>Numéro de téléphone</Text>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              placeholder="+48612345678"
              keyboardType="phone-pad"
              autoCapitalize="none"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {(localError || loginError) ? (
              <Text style={styles.error}>{localError || loginError}</Text>
            ) : null}

            <View style={styles.submit}>
              <Button
                title="Se connecter"
                onPress={handleSubmit}
                loading={isLoggingIn}
                disabled={!canSubmit}
              />
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.footer} onPress={() => navigation.navigate('Register')}>
          <Text style={styles.footerText}>
            Pas de compte ? <Text style={styles.footerLink}>Créer un compte</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  inner: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.xl },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  logoEmoji: { fontSize: 36 },
  title: { ...typography.largeTitle, color: colors.text, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xxl },
  form: { },
  label: {
    ...typography.subtle,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  error: { color: colors.danger, marginBottom: spacing.md, marginLeft: spacing.xs },
  submit: { marginTop: spacing.sm },
  footer: { alignItems: 'center', paddingVertical: spacing.xl },
  footerText: { ...typography.body, color: colors.textSecondary },
  footerLink: { color: colors.primary, fontWeight: '700' },
});
