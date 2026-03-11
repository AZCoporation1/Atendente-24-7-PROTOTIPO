import { NextResponse } from 'next/server';
import { validateEnv, isOpenAIConfigured, isSupabaseConfigured } from '@/lib/env';

export async function GET() {
  const envCheck = validateEnv();

  // Test Supabase connection
  let supabaseOk = false;
  let supabaseError = '';
  if (isSupabaseConfigured()) {
    try {
      const { createServerSupabase } = await import('@/lib/supabase/server');
      const supabase = createServerSupabase();
      const { error } = await supabase.from('business_profiles').select('id').limit(1);
      supabaseOk = !error;
      if (error) supabaseError = error.message;
    } catch (e) {
      supabaseError = e instanceof Error ? e.message : 'Unknown error';
    }
  } else {
    supabaseError = 'Não configurado';
  }

  // Test OpenAI
  let openaiOk = false;
  let openaiError = '';
  if (isOpenAIConfigured()) {
    try {
      const { getOpenAI } = await import('@/lib/openai');
      const client = getOpenAI();
      if (client) {
        const models = await client.models.list();
        openaiOk = !!models;
      }
    } catch (e) {
      openaiError = e instanceof Error ? e.message : 'Unknown error';
    }
  } else {
    openaiError = 'OPENAI_API_KEY não configurada';
  }

  // Check tables
  let tablesOk = false;
  const tables = [
    'business_profiles', 'menu_categories', 'menu_items',
    'agent_configs', 'conversations', 'messages', 'orders',
  ];
  if (supabaseOk) {
    try {
      const { createServerSupabase } = await import('@/lib/supabase/server');
      const supabase = createServerSupabase();
      let allGood = true;
      for (const table of tables) {
        const { error } = await supabase.from(table).select('id').limit(1);
        if (error) { allGood = false; break; }
      }
      tablesOk = allGood;
    } catch {
      tablesOk = false;
    }
  }

  const status = supabaseOk && openaiOk ? 'ok' : 'degraded';

  return NextResponse.json({
    status,
    timestamp: new Date().toISOString(),
    environment: {
      valid: envCheck.valid,
      issues: envCheck.issues,
    },
    services: {
      supabase: { ok: supabaseOk, error: supabaseError || undefined },
      openai: { ok: openaiOk, error: openaiError || undefined },
      database: { ok: tablesOk, tables: tables.length },
    },
    version: '1.0.0',
    mode: process.env.DEMO_MODE !== 'false' ? 'demo' : 'production',
  });
}
