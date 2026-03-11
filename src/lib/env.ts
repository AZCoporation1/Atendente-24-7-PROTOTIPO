// ============================================================
// X15 — Centralized Environment Validation
// Single source of truth for all env vars
// ============================================================

/**
 * All required server-side environment variables.
 * These are NEVER exposed to the client.
 */
function getServerEnv() {
  return {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    ADMIN_PASSCODE: process.env.ADMIN_PASSCODE || '',
    DEMO_MODE: process.env.DEMO_MODE !== 'false',
    FOLLOWUP_FALLBACK_ENABLED: process.env.FOLLOWUP_FALLBACK_ENABLED !== 'false',
    APP_BASE_URL: process.env.APP_BASE_URL || process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000',
  };
}

/**
 * All required public environment variables.
 * These ARE exposed to the client via NEXT_PUBLIC_ prefix.
 */
function getPublicEnv() {
  return {
    SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  };
}

/**
 * Validate that all critical env vars are set.
 * Returns a list of issues.
 */
export function validateEnv(): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const server = getServerEnv();
  const pub = getPublicEnv();

  if (!pub.SUPABASE_URL) issues.push('NEXT_PUBLIC_SUPABASE_URL não configurada');
  if (!pub.SUPABASE_ANON_KEY) issues.push('NEXT_PUBLIC_SUPABASE_ANON_KEY não configurada');
  if (!server.SUPABASE_SERVICE_ROLE_KEY) issues.push('SUPABASE_SERVICE_ROLE_KEY não configurada (opcional para demo)');
  if (!server.OPENAI_API_KEY) issues.push('OPENAI_API_KEY não configurada — IA desativada');

  return { valid: issues.length === 0, issues };
}

/**
 * Check if OpenAI is configured and available.
 */
export function isOpenAIConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.length > 10;
}

/**
 * Check if Supabase is configured.
 */
export function isSupabaseConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

/**
 * Get OpenAI model name.
 */
export function getOpenAIModel(): string {
  return process.env.OPENAI_MODEL || 'gpt-4o';
}

/**
 * Check if demo mode is active.
 */
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE !== 'false';
}

/**
 * Check if follow-up engine is enabled.
 */
export function isFollowupEnabled(): boolean {
  return process.env.FOLLOWUP_FALLBACK_ENABLED !== 'false';
}

/**
 * Get the admin passcode.
 */
export function getAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE || '';
}

// Export aggregated objects for convenience
export const serverEnv = getServerEnv();
export const publicEnv = getPublicEnv();
