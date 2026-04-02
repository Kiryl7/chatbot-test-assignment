import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '@/lib/config/env';

export type LlmMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
  imageUrls?: string[];
};

function toOpenRouterMessages(messages: LlmMessage[]) {
  return messages.map((message) => {
    if (message.role !== 'user' || !message.imageUrls?.length) {
      return { role: message.role, content: message.content };
    }

    const parts: Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string } }
    > = [];

    if (message.content.trim()) {
      parts.push({ type: 'text', text: message.content });
    }

    for (const url of message.imageUrls) {
      parts.push({ type: 'image_url', image_url: { url } });
    }

    if (!parts.length) {
      parts.push({ type: 'text', text: 'Analyze the attached image.' });
    }

    return {
      role: message.role,
      content: parts
    };
  });
}

export async function* streamCompletion(messages: LlmMessage[]) {
  if (env.llmProvider === 'gemini') {
    const client = new GoogleGenerativeAI(env.geminiApiKey);
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = messages
      .map((m) => {
        const imageSuffix = m.imageUrls?.length ? `\nAttached image URLs:\n${m.imageUrls.join('\n')}` : '';
        return `${m.role.toUpperCase()}: ${m.content}${imageSuffix}`;
      })
      .join('\n\n');
    const result = await model.generateContentStream(prompt);
    for await (const chunk of result.stream) {
      yield chunk.text();
    }
    return;
  }

  const client = new OpenAI({
    apiKey: env.openAiApiKey,
    baseURL: 'https://openrouter.ai/api/v1'
  });
  const hasImages = messages.some((message) => message.imageUrls?.length);
  const stream = await client.chat.completions.create({
    model: hasImages ? env.openRouterVisionModel : env.openRouterModel,
    stream: true,
    messages: toOpenRouterMessages(messages) as any
  });

  for await (const part of stream) {
    const delta = part.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}
