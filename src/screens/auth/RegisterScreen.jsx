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

export default function RegisterScreen({ navigation }) {
  const { register, isRegistering, registerError } = useAuth();
  const [phone, setPhone] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async () => {
    setLocalError(null);
    const phoneNumber = normalizePhone(phone);
    if (!phoneNumber) {
      setLocalError('Numéro invalide. Utilise le format international, ex : +48612345678');
      return;
    }
    if (password.length < 8) {
      setLocalError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    try {
      await register({ phoneNumber, password, displayName: displayName.trim() || undefined });
    } catch (_err) {
      // erreur exposée via registerError
    }
  };

  const canSubmit = phone.trim().length > 0 && password.length >= 8 && !isRegistering;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.inner}>
          <View style={styles.logo}>
            <Text style={styles.logoEmoji}>✨</Text>
          </View>

          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Inscris-toi avec ton numéro de téléphone</Text>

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

            <Text style={styles.label}>Nom affiché (optionnel)</Text>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              placeholder="Ton nom"
              value={displayName}
              onChangeText={setDisplayName}
            />

            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              placeholder="8 caractères minimum"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {(localError || registerError) ? (
              <Text style={styles.error}>{localError || registerError}</Text>
            ) : null}

            <View style={styles.submit}>
              <Button
                title="S'inscrire"
                onPress={handleSubmit}
                loading={isRegistering}
                disabled={!canSubmit}
              />
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.footer} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.footerText}>
            Déjà un compte ? <Text style={styles.footerLink}>Se connecter</Text>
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
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xl },
  form: {},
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
