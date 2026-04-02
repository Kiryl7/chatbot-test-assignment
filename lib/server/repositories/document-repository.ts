import { getSupabaseAdmin } from '@/lib/server/db/supabase-admin';

export const documentRepository = {
  async create(input: { chatId: string; name: string; mimeType: string; storagePath: string }) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('documents')
      .insert({ chat_id: input.chatId, name: input.name, mime_type: input.mimeType, storage_path: input.storagePath })
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },

  async saveChunks(documentId: string, chunks: string[]) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('document_chunks').insert(
      chunks.map((content, idx) => ({
        document_id: documentId,
        chunk_index: idx,
        content
      }))
    );
    if (error) throw error;
  },

  async searchChunks(chatId: string, query: string) {
    const supabase = getSupabaseAdmin();
    const keywords = query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8);

    let dbQuery = supabase
      .from('document_chunks')
      .select('content, documents!inner(chat_id)')
      .eq('documents.chat_id', chatId)
      .limit(8);

    if (keywords.length) {
      dbQuery = dbQuery.or(keywords.map((k) => `content.ilike.%${k}%`).join(','));
    }

    const { data, error } = await dbQuery;
    if (error) throw error;
    return (data ?? []).map((row: any) => row.content as string);
  }
};
