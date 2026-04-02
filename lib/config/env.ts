const required = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY'
] as const;

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`Missing env: ${key}`);
  }
}

export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  publicSupabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  publicSupabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  openRouterModel: process.env.OPENROUTER_MODEL ?? 'openrouter/free',
  openRouterVisionModel: process.env.OPENROUTER_VISION_MODEL ?? 'google/gemini-2.0-flash-001',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  llmProvider: (process.env.LLM_PROVIDER ?? 'openai') as 'openai' | 'gemini'
};
