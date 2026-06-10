import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors, spacing, typography } from '../theme';

/**
 * En-tête d'écran "large title" (style iOS moderne) avec sous-titre et
 * action optionnelle à droite.
 */
export default function ScreenHeader({ title, subtitle, right }) {
  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  titleBlock: { flex: 1 },
  title: { ...typography.largeTitle, color: colors.text },
  subtitle: { ...typography.subtle, color: colors.textMuted, marginTop: 2 },
  right: { marginLeft: spacing.md },
});
