'use client';

import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/config/env';

export const supabaseBrowser = createClient(env.publicSupabaseUrl, env.publicSupabaseAnonKey);
