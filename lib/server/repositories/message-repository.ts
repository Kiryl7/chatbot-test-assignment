import { getSupabaseAdmin } from '@/lib/server/db/supabase-admin';

export const messageRepository = {
  async list(chatId: string) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('messages')
      .select('*, attachments(*)')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async create(input: {
    chatId: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    attachments?: Array<{ kind: 'image' | 'document'; name: string; mime_type: string; storage_path: string; public_url?: string | null }>;
  }) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('messages')
      .insert({ chat_id: input.chatId, role: input.role, content: input.content })
      .select('*')
      .single();
    if (error) throw error;

    if (input.attachments?.length) {
      const { error: attachmentError } = await supabase.from('attachments').insert(
        input.attachments.map((a) => ({
          message_id: data.id,
          kind: a.kind,
          name: a.name,
          mime_type: a.mime_type,
          storage_path: a.storage_path,
          public_url: a.public_url ?? null
        }))
      );
      if (attachmentError) throw attachmentError;
    }

    return data;
  }
};
