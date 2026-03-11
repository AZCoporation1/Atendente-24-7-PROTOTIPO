import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured } from '@/lib/env';

/**
 * Server-side Supabase client.
 * Returns a client using anon key — safe for API routes.
 * Throws a clear error if env vars are missing.
 */
export function createServerSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      '[Supabase] NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY são obrigatórias. ' +
      'Configure as variáveis de ambiente.'
    );
  }

  return createClient(url, key);
}

export { isSupabaseConfigured };
