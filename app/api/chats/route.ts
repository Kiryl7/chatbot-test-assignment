import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getRequestIdentity } from '@/lib/server/auth';
import { chatService } from '@/lib/server/services/chat-service';

const schema = z.object({ title: z.string().optional() });

export async function GET() {
  const identity = await getRequestIdentity();
  const chats = await chatService.listChats(identity);
  return NextResponse.json({ chats });
}

export async function POST(request: NextRequest) {
  const identity = await getRequestIdentity();
  const body = schema.parse(await request.json().catch(() => ({})));
  const chat = await chatService.createChat(identity, body.title);
  return NextResponse.json({ chat }, { status: 201 });
}
