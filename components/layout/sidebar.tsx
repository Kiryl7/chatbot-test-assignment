'use client';

import Link from 'next/link';
import { MessageSquarePlus, LogIn } from 'lucide-react';
import { useChats, useCreateChat } from '@/hooks/use-chats';
import { useChatRealtime } from '@/hooks/use-chat-realtime';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export function Sidebar() {
  const { data, isLoading } = useChats();
  const createChat = useCreateChat();
  useChatRealtime();

  return (
    <aside className="hidden w-80 border-r bg-muted/30 lg:flex lg:flex-col">
      <div className="flex items-center justify-between p-4">
        <h1 className="text-lg font-semibold">Chats</h1>
        <Button
          size="icon"
          variant="outline"
          onClick={async () => {
            const res = await createChat.mutateAsync(undefined);
            window.location.href = `/chat/${res.chat.id}`;
          }}
        >
          <MessageSquarePlus className="h-4 w-4" />
        </Button>
      </div>
      <div className="px-4 pb-4">
        <Link href="/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <LogIn className="h-4 w-4" />
          Войти для сохранения истории без лимита
        </Link>
      </div>
      <ScrollArea className="flex-1 px-3 pb-3">
        <div className="space-y-2">
          {isLoading ? (
            <div className="rounded-2xl border bg-background p-3 text-sm text-muted-foreground">Loading chats...</div>
          ) : data?.chats.length ? (
            data.chats.map((chat) => (
              <Link key={chat.id} href={`/chat/${chat.id}`} className="block rounded-2xl border bg-background p-3 text-sm hover:bg-accent">
                <div className="truncate font-medium">{chat.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{new Date(chat.updated_at).toLocaleString('ru-RU')}</div>
              </Link>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed bg-background p-4 text-sm text-muted-foreground">
              Нет чатов. Создай первый диалог.
            </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
