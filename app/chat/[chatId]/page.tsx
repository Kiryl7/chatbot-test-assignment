import { ChatShell } from '@/components/chat/chat-shell';

export default function ChatPage({ params }: { params: { chatId: string } }) {
  return <ChatShell chatId={params.chatId} />;
}
