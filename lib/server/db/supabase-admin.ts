import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/config/env';

export function getSupabaseAdmin() {
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}
