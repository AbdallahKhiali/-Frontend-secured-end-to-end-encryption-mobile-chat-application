import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { listConversationsApi, openConversationApi } from '../api/conversations.api';

const CONVERSATIONS_KEY = ['conversations'];

/** Liste des conversations. */
export function useConversations() {
  return useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: listConversationsApi,
  });
}

/** Ouvre (ou crée) une conversation directe avec un utilisateur. */
export function useOpenConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: openConversationApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    },
  });
}
