import { redirect } from 'next/navigation';

export default function NewChatPage() {
  redirect('/api/chats/new');
}
