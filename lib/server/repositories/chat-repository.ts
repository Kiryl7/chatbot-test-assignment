import { getSupabaseAdmin } from '@/lib/server/db/supabase-admin';

export const chatRepository = {
  async listByOwner(owner: { userId?: string; anonId?: string }) {
    const supabase = getSupabaseAdmin();
    let query = supabase.from('chats').select('*').order('updated_at', { ascending: false });
    query = owner.userId ? query.eq('user_id', owner.userId) : query.eq('anon_session_id', owner.anonId);
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  async create(input: { title: string; userId?: string; anonId?: string }) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('chats')
      .insert({ title: input.title, user_id: input.userId ?? null, anon_session_id: input.anonId ?? null })
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },

  async findById(id: string) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('chats').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  },

  async rename(id: string, title: string) {
    const supabase = getSupabaseAdmin();
    const normalizedTitle = title.trim();
    const { error } = await supabase
      .from('chats')
      .update({ title: normalizedTitle, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  async touch(id: string) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('chats').update({ updated_at: new Date().toISOString() }).eq('id', id);
    if (error) throw error;
  }
};
