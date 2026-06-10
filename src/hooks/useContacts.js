import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import {
  listContactsApi,
  searchUsersApi,
  addContactApi,
  removeContactApi,
} from '../api/contacts.api';
import { runContactSync } from '../utils/contactSync';

const CONTACTS_KEY = ['contacts'];

/** Liste des contacts (état serveur via React Query). */
export function useContacts() {
  return useQuery({
    queryKey: CONTACTS_KEY,
    queryFn: listContactsApi,
  });
}

/**
 * Recherche d'utilisateurs. Activée seulement quand `q` est non vide.
 */
export function useUserSearch(q) {
  const term = q.trim();
  return useQuery({
    queryKey: ['users', 'search', term],
    queryFn: () => searchUsersApi(term),
    enabled: term.length > 0,
  });
}

/** Ajout d'un contact + invalidation des listes concernées. */
export function useAddContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addContactApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_KEY });
      queryClient.invalidateQueries({ queryKey: ['users', 'search'] });
    },
  });
}

/** Synchronisation du carnet : ajoute automatiquement les contacts sur l'app. */
export function useSyncContacts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runContactSync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_KEY });
    },
  });
}

/** Suppression d'un contact + invalidation de la liste. */
export function useRemoveContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeContactApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_KEY });
    },
  });
}
