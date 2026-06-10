import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

import { useUserSearch, useAddContact } from '../../hooks/useContacts';
import { colors, spacing, radius, typography, shadow } from '../../theme';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';

function UserRow({ user, onAdd, isAdding }) {
  const name = user.displayName || user.username;
  const sub = user.username ? `@${user.username}` : user.phoneNumber || '';

  return (
    <View style={styles.card}>
      <Avatar name={name} size={48} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {sub ? <Text style={styles.sub} numberOfLines={1}>{sub}</Text> : null}
      </View>
      {user.isContact ? (
        <Text style={styles.added}>Ajouté</Text>
      ) : (
        <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(user)} disabled={isAdding} activeOpacity={0.85}>
          {isAdding ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.addText}>Ajouter</Text>}
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function AddContactScreen() {
  const [query, setQuery] = useState('');
  const { data: users, isFetching } = useUserSearch(query);
  const addContact = useAddContact();
  const [pendingId, setPendingId] = useState(null);

  const handleAdd = (user) => {
    setPendingId(user.id);
    addContact.mutate({ contactUserId: user.id }, { onSettled: () => setPendingId(null) });
  };

  const term = query.trim();

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.search}
          placeholderTextColor={colors.placeholder}
          placeholder="Nom, username ou email"
          autoCapitalize="none"
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
      </View>

      {isFetching ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={users || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <UserRow user={item} onAdd={handleAdd} isAdding={pendingId === item.id} />
          )}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.listContent, (users || []).length === 0 && styles.listEmpty]}
          ListEmptyComponent={
            <EmptyState
              emoji={term.length === 0 ? '🔎' : '🤷'}
              title={term.length === 0 ? 'Rechercher un contact' : 'Aucun résultat'}
              subtitle={
                term.length === 0
                  ? 'Saisis un nom, un username ou un email pour trouver quelqu’un.'
                  : 'Aucun utilisateur ne correspond à ta recherche.'
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  searchIcon: { fontSize: 16, marginRight: spacing.sm, opacity: 0.6 },
  search: { flex: 1, paddingVertical: 13, fontSize: 16, color: colors.text },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  listContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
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
  name: { ...typography.bodyStrong, color: colors.text },
  sub: { ...typography.subtle, color: colors.textSecondary, marginTop: 2 },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minWidth: 84,
    alignItems: 'center',
  },
  addText: { color: colors.onPrimary, fontWeight: '700' },
  added: { color: colors.textMuted, fontWeight: '600', paddingHorizontal: spacing.sm },
});
