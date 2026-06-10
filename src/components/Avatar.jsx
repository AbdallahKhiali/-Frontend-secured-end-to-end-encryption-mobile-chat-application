import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors } from '../theme';

/**
 * Avatar circulaire avec initiale et pastille de présence optionnelle.
 * Couleurs issues de la palette existante (fond bleu très clair, initiale bleue).
 */
export default function Avatar({ name = '?', size = 56, online = false, showPresence = false }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?';
  const dot = Math.max(12, Math.round(size * 0.26));

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.circle,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        <Text style={[styles.initial, { fontSize: size * 0.4 }]}>{initial}</Text>
      </View>
      {showPresence ? (
        <View
          style={[
            styles.dot,
            {
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: online ? colors.success : colors.textMuted,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: colors.primary, fontWeight: '700' },
  dot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderWidth: 2.5,
    borderColor: colors.surface,
  },
});
