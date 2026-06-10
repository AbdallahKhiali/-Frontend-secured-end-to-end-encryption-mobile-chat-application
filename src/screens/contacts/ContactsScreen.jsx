import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useContacts, useRemoveContact, useSyncContacts } from '../../hooks/useContacts';
import { useOpenConversation } from '../../hooks/useConversations';
import { colors, spacing, radius, typography, shadow, TAB_BAR_SPACE } from '../../theme';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';
import ScreenHeader from '../../components/ScreenHeader';

function ContactRow({ contact, onRemove, onOpen }) {
  const user = contact.contactUser || {};
  const name = contact.alias || user.displayName || user.username;
  const sub = user.username ? `@${user.username}` : user.phoneNumber || '';

  return (
    <TouchableOpacity style={styles.card} onPress={() => onOpen(contact)} activeOpacity={0.7}>
      <Avatar name={name} size={52} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {sub ? <Text style={styles.sub} numberOfLines={1}>{sub}</Text> : null}
      </View>
      <TouchableOpacity
        onPress={() => onRemove(contact)}
        style={styles.removeBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.removeIcon}>🗑</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function ContactsScreen({ navigation }) {
  const { data: contacts, isLoading, isError, refetch, isRefetching } = useContacts();
  const removeContact = useRemoveContact();
  const openConversation = useOpenConversation();
  const syncContacts = useSyncContacts();

  const handleSync = () => {
    syncContacts.mutate(undefined, {
      onSuccess: (res) => {
        Alert.alert(
          'Synchronisation terminée',
          res.added > 0
            ? `${res.added} contact(s) ajouté(s) depuis ton carnet.`
            : "Aucun nouveau contact sur l'app pour le moment.",
        );
      },
      onError: (err) => {
        Alert.alert(
          'Synchronisation impossible',
          err?.code === 'PERMISSION_DENIED'
            ? "Autorise l'accès aux contacts pour trouver tes amis."
            : 'Une erreur est survenue pendant la synchronisation.',
        );
      },
    });
  };

  const handleOpen = (contact) => {
    const user = contact.contactUser || {};
    openConversation.mutate(user.id, {
      onSuccess: (conversation) => {
        const other =
          (conversation.participants || []).find((p) => p.id === user.id) || {};
        navigation.navigate('Chat', {
          conversationId: conversation.id,
          title: contact.alias || user.displayName || user.username,
          otherUserId: user.id,
          peerPublicKey: other.publicKey,
        });
      },
    });
  };

  const handleRemove = (contact) => {
    const name = contact.alias || contact.contactUser?.username;
    Alert.alert('Supprimer le contact', `Retirer ${name} de vos contacts ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => removeContact.mutate(contact.id) },
    ]);
  };

  const ListHeader = (
    <TouchableOpacity style={styles.syncCard} onPress={handleSync} disabled={syncContacts.isPending} activeOpacity={0.8}>
      {syncContacts.isPending ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          <Text style={styles.syncIcon}>🔄</Text>
          <View style={styles.syncTextBlock}>
            <Text style={styles.syncTitle}>Synchroniser mes contacts</Text>
            <Text style={styles.syncSub}>Trouve tes amis déjà sur l'app</Text>
          </View>
        </>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Contacts" subtitle="Tes contacts utilisant l'app" />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Impossible de charger les contacts.</Text>
          <TouchableOpacity onPress={refetch}>
            <Text style={styles.link}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={ListHeader}
          renderItem={({ item }) => (
            <ContactRow contact={item} onRemove={handleRemove} onOpen={handleOpen} />
          )}
          onRefresh={refetch}
          refreshing={isRefetching}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              emoji="👥"
              title="Aucun contact"
              subtitle="Synchronise ton carnet ou ajoute quelqu'un manuellement pour démarrer une conversation sécurisée."
              ctaLabel="Ajouter un contact"
              onCta={() => navigation.navigate('AddContact')}
            />
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddContact')} activeOpacity={0.85}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: TAB_BAR_SPACE, flexGrow: 1 },
  syncCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    minHeight: 64,
  },
  syncIcon: { fontSize: 22, marginRight: spacing.md },
  syncTextBlock: {},
  syncTitle: { ...typography.bodyStrong, color: colors.primary },
  syncSub: { ...typography.caption, color: colors.primary, opacity: 0.8, marginTop: 2 },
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
  name: { ...typography.bodyStrong, color: colors.text },
  sub: { ...typography.subtle, color: colors.textSecondary, marginTop: 2 },
  removeBtn: { padding: spacing.sm },
  removeIcon: { fontSize: 18, opacity: 0.6 },
  errorText: { color: colors.danger, marginBottom: spacing.sm },
  link: { color: colors.primary, fontWeight: '700' },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: TAB_BAR_SPACE + spacing.sm,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.floating,
  },
  fabText: { color: colors.onPrimary, fontSize: 32, lineHeight: 36 },
});
