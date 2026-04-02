'use client';

import Image from 'next/image';

export function MessageList({
  messages,
  streamingText
}: {
  messages: any[];
  streamingText?: string;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6">
      {!messages.length && !streamingText ? (
        <div className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">
          Задай вопрос, прикрепи изображение или документ.
        </div>
      ) : null}

      {messages.map((message) => (
        <div key={message.id} className={message.role === 'user' ? 'self-end' : 'self-start'}>
          <div className={message.role === 'user' ? 'max-w-[80%] rounded-3xl bg-primary px-4 py-3 text-primary-foreground' : 'max-w-[80%] rounded-3xl border bg-background px-4 py-3'}>
            <div className="whitespace-pre-wrap text-sm leading-6">{message.content}</div>
            {message.attachments?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {message.attachments.map((attachment: any) =>
                  attachment.kind === 'image' && attachment.public_url ? (
                    <Image
                      key={attachment.id}
                      src={attachment.public_url}
                      alt={attachment.name}
                      width={160}
                      height={160}
                      className="rounded-2xl border object-cover"
                    />
                  ) : (
                    <div key={attachment.id} className="rounded-xl border bg-muted px-3 py-2 text-xs text-muted-foreground">
                      {attachment.name}
                    </div>
                  )
                )}
              </div>
            ) : null}
          </div>
        </div>
      ))}

      {streamingText ? (
        <div className="self-start rounded-3xl border bg-background px-4 py-3">
          <div className="whitespace-pre-wrap text-sm leading-6">{streamingText}</div>
        </div>
      ) : null}
    </div>
  );
}
