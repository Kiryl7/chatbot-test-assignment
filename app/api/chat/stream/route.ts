import { NextRequest } from 'next/server';
import { z } from 'zod';
import { chatService } from '@/lib/server/services/chat-service';
import { getRequestIdentity } from '@/lib/server/auth';
import { anonymousService } from '@/lib/server/services/anonymous-service';

const schema = z.object({
  chatId: z.string(),
  prompt: z.string().min(1),
  attachments: z
    .array(
      z.object({
        kind: z.enum(['image', 'document']),
        name: z.string(),
        mimeType: z.string(),
        storagePath: z.string(),
        publicUrl: z.string().nullable().optional()
      })
    )
    .optional()
});

export async function POST(request: NextRequest) {
  try {
    const identity = await getRequestIdentity();
    const body = schema.parse(await request.json());

    if (identity.type === 'anonymous') {
      try {
        await anonymousService.assertCanAsk(identity.anonId);
      } catch {
        return Response.json({ error: 'Anonymous free limit reached (3 questions).' }, { status: 403 });
      }
    }

    const stream = await chatService.streamAnswer(identity, body);

    if (identity.type === 'anonymous') {
      try {
        await anonymousService.consumeAsk(identity.anonId);
      } catch {
        return Response.json({ error: 'Anonymous free limit reached (3 questions).' }, { status: 403 });
      }
    }

    const encoder = new TextEncoder();

    return new Response(
      new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              controller.enqueue(encoder.encode(chunk));
            }
            controller.close();
          } catch {
            controller.close();
          }
        }
      }),
      {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked'
        }
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to stream response';
    const status = message === 'FORBIDDEN' ? 403 : 500;
    return Response.json({ error: message }, { status });
  }
}
