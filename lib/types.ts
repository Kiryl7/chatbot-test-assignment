export type ChatSummary = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  ownerType: 'user' | 'anonymous';
};

export type Attachment = {
  id: string;
  kind: 'image' | 'document';
  name: string;
  mimeType: string;
  storagePath: string;
  publicUrl?: string | null;
};

export type Message = {
  id: string;
  chatId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  attachments?: Attachment[];
};

export type UserProfile = {
  id: string;
  email: string;
};
