import { chatRepository } from '@/lib/server/repositories/chat-repository';
import { messageRepository } from '@/lib/server/repositories/message-repository';
import { documentRepository } from '@/lib/server/repositories/document-repository';
import { streamCompletion, type LlmMessage } from '@/lib/server/llm/provider';

function buildChatTitle(prompt: string) {
  const normalized = prompt.replace(/\s+/g, ' ').trim();
  if (!normalized) return 'New chat';
  return normalized.slice(0, 60);
}

function toLlmMessage(message: {
  role: 'user' | 'assistant' | 'system';
  content: string;
  attachments?: Array<{ kind: 'image' | 'document'; public_url?: string | null }>;
}): LlmMessage {
  return {
    role: message.role,
    content: message.content,
    imageUrls: message.attachments
      ?.filter((attachment) => attachment.kind === 'image' && attachment.public_url)
      .map((attachment) => attachment.public_url as string)
  };
}

export const chatService = {
  async assertAccess(chatId: string, identity: { type: 'user' | 'anonymous'; userId?: string; anonId?: string }) {
    const chat = await chatRepository.findById(chatId);
    if (identity.type === 'user' && chat.user_id !== identity.userId) throw new Error('FORBIDDEN');
    if (identity.type === 'anonymous' && chat.anon_session_id !== identity.anonId) throw new Error('FORBIDDEN');
    return chat;
  },

  async listChats(identity: { type: 'user' | 'anonymous'; userId?: string; anonId?: string }) {
    return chatRepository.listByOwner({ userId: identity.userId, anonId: identity.anonId });
  },

  async createChat(identity: { type: 'user' | 'anonymous'; userId?: string; anonId?: string }, title?: string) {
    return chatRepository.create({
      title: title?.trim() || 'New chat',
      userId: identity.userId,
      anonId: identity.anonId
    });
  },

  async listMessages(chatId: string, identity: { type: 'user' | 'anonymous'; userId?: string; anonId?: string }) {
    await this.assertAccess(chatId, identity);
    return messageRepository.list(chatId);
  },

  async streamAnswer(identity: { type: 'user' | 'anonymous'; userId?: string; anonId?: string }, input: {
    chatId: string;
    prompt: string;
    attachments?: Array<{ kind: 'image' | 'document'; name: string; mimeType: string; storagePath: string; publicUrl?: string | null }>;
  }) {
    const chat = await this.assertAccess(input.chatId, identity);
    const previousMessages = await messageRepository.list(input.chatId);
    const contextChunks = await documentRepository.searchChunks(input.chatId, input.prompt);

    const systemContext = contextChunks.length
      ? `Use uploaded document context when relevant:\n${contextChunks.join('\n---\n')}`
      : 'Answer helpfully and concisely.';

    const llmMessages: LlmMessage[] = [
      { role: 'system' as const, content: systemContext },
      ...previousMessages.map((message) =>
        toLlmMessage({
          role: message.role,
          content: message.content,
          attachments: message.attachments
        })
      ),
      {
        role: 'user' as const,
        content: input.prompt,
        imageUrls: input.attachments
          ?.filter((attachment) => attachment.kind === 'image' && attachment.publicUrl)
          .map((attachment) => attachment.publicUrl as string)
      }
    ];

    let answer = '';
    const iterator = streamCompletion(llmMessages)[Symbol.asyncIterator]();
    const firstChunk = await iterator.next();

    await messageRepository.create({
      chatId: input.chatId,
      role: 'user',
      content: input.prompt,
      attachments: input.attachments?.map((a) => ({
        kind: a.kind,
        name: a.name,
        mime_type: a.mimeType,
        storage_path: a.storagePath,
        public_url: a.publicUrl ?? null
      }))
    });

    if ((!previousMessages.length || chat.title === 'New chat') && input.prompt.trim()) {
      await chatRepository.rename(input.chatId, buildChatTitle(input.prompt));
    }

    await chatRepository.touch(input.chatId);

    async function* forward() {
      if (!firstChunk.done && firstChunk.value) {
        answer += firstChunk.value;
        yield firstChunk.value;
      }

      while (true) {
        const chunk = await iterator.next();
        if (chunk.done) break;

        const value = chunk.value;
        if (!value) continue;

        answer += value;
        yield value;
      }

      if (!answer) {
        return;
      }

      await messageRepository.create({
        chatId: input.chatId,
        role: 'assistant',
        content: answer
      });
      await chatRepository.touch(input.chatId);
    }

    return forward();
  }
};
