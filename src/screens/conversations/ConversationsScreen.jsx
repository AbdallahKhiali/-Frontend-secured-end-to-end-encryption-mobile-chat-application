import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useConversations } from '../../hooks/useConversations';
import { useAuthStore } from '../../store/authStore';
import { useSocketStore } from '../../store/socketStore';
import { colors, spacing, radius, typography, shadow, TAB_BAR_SPACE } from '../../theme';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';
import ScreenHeader from '../../components/ScreenHeader';

/** Renvoie l'autre participant d'une conversation directe. */
function getOther(conversation, meId) {
  const list = conversation.participants || [];
  return list.find((p) => p.id !== meId) || list[0] || {};
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { day: '2-digit', month: '2-digit' });
}

function ConversationRow({ conversation, meId, onPress }) {
  const other = getOther(conversation, meId);
  const name = other.displayName || other.username || 'Utilisateur';
  const isOnline = useSocketStore((s) => !!s.onlineUsers[other.id]);
  const preview = conversation.lastMessage?.body || 'Aucun message';
  const time = formatTime(conversation.lastMessage?.sentAt);

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(conversation, other)} activeOpacity={0.7}>
      <Avatar name={name} size={56} online={isOnline} showPresence />
      <View style={styles.info}>
        <View style={styles.lineTop}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          {time ? <Text style={styles.time}>{time}</Text> : null}
        </View>
        <Text style={styles.preview} numberOfLines={1}>{preview}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function ConversationsScreen({ navigation }) {
  const { data: conversations, isLoading, isError, refetch, isRefetching } = useConversations();
  const meId = useAuthStore((s) => s.user?.id);

  const openChat = (conversation, other) => {
    navigation.navigate('Chat', {
      conversationId: conversation.id,
      title: other.displayName || other.username,
      otherUserId: other.id,
      peerPublicKey: other.publicKey,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Chats" subtitle="Messagerie chiffrée de bout en bout" />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Impossible de charger les conversations.</Text>
          <TouchableOpacity onPress={refetch}>
            <Text style={styles.link}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ConversationRow conversation={item} meId={meId} onPress={openChat} />
          )}
          onRefresh={refetch}
          refreshing={isRefetching}
          contentContainerStyle={[
            styles.listContent,
            (conversations || []).length === 0 && styles.listEmpty,
          ]}
          ListEmptyComponent={
            <EmptyState
              emoji="💬"
              title="No conversations yet"
              subtitle="Your conversations are protected end-to-end. Start chatting with a contact to begin."
              ctaLabel="New Conversation"
              onCta={() => navigation.navigate('Contacts')}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: TAB_BAR_SPACE },
  listEmpty: { flexGrow: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  info: { flex: 1, marginLeft: spacing.md },
  lineTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { ...typography.bodyStrong, color: colors.text, flex: 1, marginRight: spacing.sm },
  time: { ...typography.caption, color: colors.textMuted },
  preview: { ...typography.subtle, color: colors.textSecondary, marginTop: 3 },
  errorText: { color: colors.danger, marginBottom: spacing.sm },
  link: { color: colors.primary, fontWeight: '700' },
});
