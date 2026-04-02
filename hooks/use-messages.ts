'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export function useMessages(chatId: string) {
  return useQuery({
    enabled: Boolean(chatId),
    queryKey: ['messages', chatId],
    queryFn: () => apiClient.get<{ messages: any[] }>(`/api/chats/${chatId}/messages`)
  });
}

export function useRefreshMessages(chatId: string) {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['messages', chatId] });
}
