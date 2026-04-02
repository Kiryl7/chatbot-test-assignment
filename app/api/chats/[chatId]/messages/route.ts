import { NextResponse } from 'next/server';
import { chatService } from '@/lib/server/services/chat-service';
import { getRequestIdentity } from '@/lib/server/auth';

export async function GET(_: Request, { params }: { params: { chatId: string } }) {
  const identity = await getRequestIdentity();
  const messages = await chatService.listMessages(params.chatId, identity);
  return NextResponse.json({ messages });
}
