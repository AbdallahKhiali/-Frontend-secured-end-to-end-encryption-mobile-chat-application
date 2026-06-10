import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors, spacing, radius, typography } from '../theme';
import Button from './Button';

/**
 * État vide élégant : illustration (emoji dans un cercle doux), titre,
 * sous-titre et CTA optionnel. Centré.
 */
export default function EmptyState({ emoji = '💬', title, subtitle, ctaLabel, onCta }) {
  return (
    <View style={styles.container}>
      <View style={styles.illustration}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {ctaLabel && onCta ? (
        <View style={styles.cta}>
          <Button title={ctaLabel} onPress={onCta} fullWidth={false} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  illustration: {
    width: 112,
    height: 112,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  emoji: { fontSize: 48 },
  title: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  cta: { marginTop: spacing.xl },
});
