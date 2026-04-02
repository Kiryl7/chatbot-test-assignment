'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ImagePlus, FileText, SendHorizonal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { apiClient } from '@/lib/api/client';
import { supabaseBrowser } from '@/lib/auth/supabase-browser';

export type PendingAttachment = {
  kind: 'image' | 'document';
  name: string;
  mimeType: string;
  storagePath: string;
  publicUrl?: string | null;
};

export function ChatComposer({
  chatId,
  onStream,
  onDone
}: {
  chatId: string;
  onStream: (text: string) => void;
  onDone: () => void;
}) {
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [isSending, setIsSending] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File, endpoint: '/api/uploads/image' | '/api/uploads/document') {
    const fd = new FormData();
    fd.append('file', file);
    if (endpoint === '/api/uploads/document') fd.append('chatId', chatId);
    const response = await apiClient.postForm<{ attachment: PendingAttachment }>(endpoint, fd);
    setAttachments((prev) => [...prev, response.attachment]);
    toast.success(`${file.name} uploaded`);
  }

  async function send() {
    if (isSending || (!value.trim() && !attachments.length)) return;
    setIsSending(true);
    onStream('');

    try {
      const { data } = await supabaseBrowser.auth.getSession();
      const token = data.session?.access_token;
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers,
        body: JSON.stringify({ chatId, prompt: value, attachments })
      });

      if (!response.ok || !response.body) {
        const contentType = response.headers.get('content-type') ?? '';
        const payload = contentType.includes('application/json') ? await response.json().catch(() => null) : null;
        const message = payload?.error ?? (await response.text()) ?? 'Failed to send message';
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        onStream(fullText);
      }

      setValue('');
      setAttachments([]);
      onDone();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="border-t bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4">
        {attachments.length ? (
          <div className="flex flex-wrap gap-2">
            {attachments.map((attachment) => (
              <div key={`${attachment.kind}-${attachment.storagePath}`} className="rounded-xl border bg-muted px-3 py-2 text-xs">
                {attachment.name}
              </div>
            ))}
          </div>
        ) : null}
        <div className="rounded-3xl border bg-background p-3 shadow-sm">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Напиши сообщение..."
            className="min-h-[88px] resize-none border-0 px-1 py-1 leading-6 shadow-none focus-visible:ring-0"
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void send();
              }
            }}
            onPaste={async (event) => {
              const item = Array.from(event.clipboardData.items).find((it) => it.type.startsWith('image/'));
              if (item) {
                const file = item.getAsFile();
                if (file) await upload(file, '/api/uploads/image');
              }
            }}
          />
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], '/api/uploads/image')} />
              <input ref={docInputRef} type="file" accept=".txt,.md,.pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], '/api/uploads/document')} />
              <Button variant="ghost" size="icon" onClick={() => imageInputRef.current?.click()}>
                <ImagePlus className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => docInputRef.current?.click()}>
                <FileText className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={() => void send()} disabled={isSending}>
              <SendHorizonal className="mr-2 h-4 w-4" />
              {isSending ? 'Отправка...' : 'Отправить'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
