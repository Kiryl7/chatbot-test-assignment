'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { MessageList } from '@/components/chat/message-list';
import { ChatComposer } from '@/components/chat/chat-composer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMessages, useRefreshMessages } from '@/hooks/use-messages';

export function ChatShell({ chatId }: { chatId: string }) {
  const { data, isLoading } = useMessages(chatId);
  const [streamingText, setStreamingText] = useState('');
  const refreshMessages = useRefreshMessages(chatId);

  return (
    <div className="flex h-screen bg-muted/20">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="border-b bg-background px-4 py-4">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-semibold">AI Chat Demo</h2>
            <p className="text-sm text-muted-foreground">Streaming, uploads, auth, realtime sync.</p>
          </div>
        </header>

        <ScrollArea className="flex min-h-0 flex-1">
          {isLoading ? <div className="p-6 text-sm text-muted-foreground">Loading messages...</div> : <MessageList messages={data?.messages ?? []} streamingText={streamingText} />}
        </ScrollArea>

        <ChatComposer
          chatId={chatId}
          onStream={setStreamingText}
          onDone={() => {
            setStreamingText('');
            refreshMessages();
          }}
        />
      </main>
    </div>
  );
}
