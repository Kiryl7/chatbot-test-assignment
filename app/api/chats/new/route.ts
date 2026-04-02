import { NextResponse } from 'next/server';
import { getRequestIdentity } from '@/lib/server/auth';
import { chatService } from '@/lib/server/services/chat-service';

export async function GET(request: Request) {
  const identity = await getRequestIdentity();
  const chat = await chatService.createChat(identity);

  return NextResponse.redirect(new URL(`/chat/${chat.id}`, request.url));
}
