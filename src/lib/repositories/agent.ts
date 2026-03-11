// ============================================================
// X15 — Agent Config Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { AgentConfig, AgentContext, DemoRuntimeSettings } from '@/types/database';
import { getBusinessBySlug } from './business';
import { getMenuSnapshot } from './menu';
import { getAdminSettingsMap } from './settings';

export async function getActiveAgentConfig(businessId: string): Promise<AgentConfig | null> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('agent_configs')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  return data as AgentConfig | null;
}

export async function updateAgentConfig(id: string, updates: Partial<AgentConfig>): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('agent_configs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

export async function getDemoRuntimeSettings(businessId: string): Promise<DemoRuntimeSettings | null> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('demo_runtime_settings')
    .select('*')
    .eq('business_id', businessId)
    .single();
  return data as DemoRuntimeSettings | null;
}

export async function updateDemoRuntime(businessId: string, updates: Partial<DemoRuntimeSettings>): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('demo_runtime_settings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('business_id', businessId);
  return !error;
}

/**
 * Load the full agent context for a business slug.
 * This is the single call that powers the /api/chat route.
 */
export async function loadAgentContext(slug: string): Promise<AgentContext | null> {
  const business = await getBusinessBySlug(slug);
  if (!business) return null;

  const [config, menu, runtime, adminSettings] = await Promise.all([
    getActiveAgentConfig(business.id),
    getMenuSnapshot(business.id),
    getDemoRuntimeSettings(business.id),
    getAdminSettingsMap(business.id),
  ]);

  if (!config) return null;

  return {
    business,
    config,
    menu,
    runtime: runtime || {
      id: '', business_id: business.id,
      eta_mode: 'demo', allowed_eta_values: [30, 40, 50],
      default_eta_minutes: 40, randomize_demo_eta: true,
      followup_seconds: 30, max_followups_per_conversation: 2,
      message_max_chars: 200,
      created_at: '', updated_at: '',
    },
    adminSettings,
  };
}
