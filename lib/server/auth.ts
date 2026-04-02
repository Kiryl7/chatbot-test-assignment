import { headers, cookies } from 'next/headers';
import { nanoid } from 'nanoid';
import { getSupabaseAdmin } from '@/lib/server/db/supabase-admin';

export const ANON_COOKIE = 'anon_session_id';

export async function getRequestIdentity() {
  const authHeader = headers().get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (token) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data.user) {
      return { type: 'user' as const, userId: data.user.id, email: data.user.email ?? '' };
    }
  }

  const cookieStore = cookies();
  let anonId = cookieStore.get(ANON_COOKIE)?.value;
  if (!anonId) {
    anonId = nanoid();
    cookieStore.set(ANON_COOKIE, anonId, { httpOnly: true, sameSite: 'lax', path: '/' });
  }

  return { type: 'anonymous' as const, anonId };
}
