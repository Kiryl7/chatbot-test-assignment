'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabaseBrowser } from '@/lib/auth/supabase-browser';

export function useChatRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabaseBrowser
      .channel('chat-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chats' }, () => {
        queryClient.invalidateQueries({ queryKey: ['chats'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
        const chatId = (payload.new as any)?.chat_id ?? (payload.old as any)?.chat_id;
        if (chatId) {
          queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
        }
      })
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, [queryClient]);
}
