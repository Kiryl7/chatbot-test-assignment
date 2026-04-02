import { getSupabaseAdmin } from '@/lib/server/db/supabase-admin';

const FREE_LIMIT = 3;

export const anonymousService = {
  async assertCanAsk(anonId: string) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('anonymous_usage').select('*').eq('anon_session_id', anonId).maybeSingle();
    if (error) throw error;

    if (!data) {
      return { remaining: FREE_LIMIT };
    }

    if (data.questions_used >= FREE_LIMIT) {
      throw new Error('FREE_LIMIT_REACHED');
    }

    return { remaining: FREE_LIMIT - data.questions_used };
  },

  async consumeAsk(anonId: string) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('anonymous_usage').select('*').eq('anon_session_id', anonId).maybeSingle();
    if (error) throw error;

    if (!data) {
      await supabase.from('anonymous_usage').insert({ anon_session_id: anonId, questions_used: 1 });
      return { remaining: FREE_LIMIT - 1 };
    }

    if (data.questions_used >= FREE_LIMIT) {
      throw new Error('FREE_LIMIT_REACHED');
    }

    const next = data.questions_used + 1;
    await supabase.from('anonymous_usage').update({ questions_used: next }).eq('anon_session_id', anonId);
    return { remaining: FREE_LIMIT - next };
  }
};
