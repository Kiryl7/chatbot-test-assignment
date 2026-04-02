'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export function useChats() {
  return useQuery({
    queryKey: ['chats'],
    queryFn: () => apiClient.get<{ chats: any[] }>('/api/chats')
  });
}

export function useCreateChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) => apiClient.post<{ chat: any }>('/api/chats', { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    }
  });
}
