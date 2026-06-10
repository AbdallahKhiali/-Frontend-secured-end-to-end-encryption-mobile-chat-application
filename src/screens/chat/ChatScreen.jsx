import React, { useState, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';

import { useChat } from '../../hooks/useChat';
import { useAuthStore } from '../../store/authStore';
import { useSocketStore } from '../../store/socketStore';
import MessageBubble from '../../components/MessageBubble';
import EmptyState from '../../components/EmptyState';
import { colors, spacing, radius, typography, shadow } from '../../theme';

export default function ChatScreen({ route, navigation }) {
  const { conversationId, title, otherUserId } = route.params || {};
  const meId = useAuthStore((s) => s.user?.id);
  const isOnline = useSocketStore((s) => (otherUserId ? !!s.onlineUsers[otherUserId] : false));

  const { messages, isLoading, isError, sendMessage } = useChat(conversationId, otherUserId);
  const [text, setText] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: title || 'Conversation',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('Verify', { peerUserId: otherUserId, title })}
          style={{ paddingHorizontal: spacing.sm }}
        >
          <Text style={{ fontSize: 18 }}>🔒</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, title, otherUserId]);

  const handleSend = () => {
    const value = text.trim();
    if (!value) return;
    sendMessage(value);
    setText('');
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.hint}>Synchronisation chiffrée…</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Impossible de charger la conversation.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.presenceBar}>
        <View style={[styles.dot, isOnline ? styles.dotOnline : styles.dotOffline]} />
        <Text style={styles.presenceText}>{isOnline ? 'En ligne' : 'Hors ligne'}</Text>
        <Text style={styles.encrypted}>🔒 Chiffré (Signal)</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MessageBubble message={item} isMine={item.sender?.id === meId} />
        )}
        inverted
        contentContainerStyle={[
          styles.listContent,
          messages.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              emoji="🔐"
              title="Conversation sécurisée"
              subtitle="Vos messages sont chiffrés de bout en bout. Écris le premier message pour commencer."
            />
          </View>
        }
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.placeholder}
          placeholder="Message..."
          value={text}
          onChangeText={setText}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim()}
          activeOpacity={0.85}
        >
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  hint: { marginTop: spacing.md, color: colors.textMuted, ...typography.subtle },
  errorText: { color: colors.danger },
  presenceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.sm },
  dotOnline: { backgroundColor: colors.success },
  dotOffline: { backgroundColor: colors.textMuted },
  presenceText: { ...typography.caption, color: colors.textSecondary },
  encrypted: { ...typography.caption, color: colors.successDark, marginLeft: 'auto' },
  listContent: { paddingVertical: spacing.md },
  listEmpty: { flexGrow: 1, justifyContent: 'center' },
  // Contre-rotation : la FlatList est "inverted", on remet l'état vide à l'endroit.
  emptyWrap: { flex: 1, minHeight: 320, justifyContent: 'center', transform: [{ scaleY: -1 }] },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
    marginRight: spacing.sm,
    color: colors.text,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  sendBtnDisabled: { opacity: 0.45 },
  sendIcon: { color: colors.onPrimary, fontSize: 18, marginLeft: 2 },
});
