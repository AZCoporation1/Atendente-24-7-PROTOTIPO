// ============================================================
// X15 — Admin Settings Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { AdminSetting } from '@/types/database';

export async function getAdminSettings(businessId: string): Promise<AdminSetting[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('admin_settings')
    .select('*')
    .eq('business_id', businessId)
    .order('setting_key');
  return (data || []) as AdminSetting[];
}

export async function getAdminSettingsMap(businessId: string): Promise<Record<string, unknown>> {
  const settings = await getAdminSettings(businessId);
  const map: Record<string, unknown> = {};
  settings.forEach((s) => { map[s.setting_key] = s.setting_value; });
  return map;
}

export async function getAdminSetting(businessId: string, key: string): Promise<unknown | null> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('business_id', businessId)
    .eq('setting_key', key)
    .single();
  return data?.setting_value ?? null;
}

export async function upsertAdminSetting(businessId: string, key: string, value: unknown): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('admin_settings')
    .upsert({
      business_id: businessId,
      setting_key: key,
      setting_value: value,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'business_id,setting_key' });
  return !error;
}

export async function deleteAdminSetting(businessId: string, key: string): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('admin_settings')
    .delete()
    .eq('business_id', businessId)
    .eq('setting_key', key);
  return !error;
}
