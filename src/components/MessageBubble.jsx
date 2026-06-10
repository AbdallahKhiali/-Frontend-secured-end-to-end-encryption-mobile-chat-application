import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors, radius, spacing } from '../theme';

/** Heure courte (HH:MM) à partir d'une date ISO. */
function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/** Indicateur d'accusé de réception pour les messages envoyés. */
function statusIndicator(status) {
  switch (status) {
    case 'sending':
      return { text: '🕓', color: colors.bubbleMineMeta };
    case 'failed':
      return { text: '⚠', color: '#ffd2d2' };
    case 'sent':
      return { text: '✓', color: colors.bubbleMineMeta };
    case 'delivered':
      return { text: '✓✓', color: colors.bubbleMineMeta };
    case 'read':
      return { text: '✓✓', color: '#4ade80' };
    default:
      return { text: '', color: colors.bubbleMineMeta };
  }
}

/** Bulle de message. `isMine` aligne à droite (envoyé) ou à gauche (reçu). */
function MessageBubble({ message, isMine }) {
  const indicator = statusIndicator(message.status);

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
        <Text style={[styles.body, isMine && styles.bodyMine]}>{message.body}</Text>
        <View style={styles.meta}>
          <Text style={[styles.time, isMine && styles.timeMine]}>
            {formatTime(message.createdAt)}
          </Text>
          {isMine ? (
            <Text style={[styles.status, { color: indicator.color }]}>{indicator.text}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default React.memo(MessageBubble);

const styles = StyleSheet.create({
  row: { paddingHorizontal: spacing.lg, marginVertical: 4, flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowOther: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMine: { backgroundColor: colors.bubbleMine, borderBottomRightRadius: 6 },
  bubbleOther: { backgroundColor: colors.bubbleOther, borderBottomLeftRadius: 6 },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  bodyMine: { color: colors.onPrimary },
  meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginTop: 3 },
  time: { fontSize: 11, color: colors.textMuted },
  timeMine: { color: colors.bubbleMineMeta },
  status: { fontSize: 11, marginLeft: 4 },
});
