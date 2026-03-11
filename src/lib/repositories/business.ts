// ============================================================
// X15 — Business Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { BusinessProfile } from '@/types/database';

export async function getBusinessBySlug(slug: string): Promise<BusinessProfile | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  if (error || !data) return null;
  return data as BusinessProfile;
}

export async function getBusinessId(slug: string): Promise<string | null> {
  const biz = await getBusinessBySlug(slug);
  return biz?.id ?? null;
}

export async function updateBusiness(id: string, updates: Partial<BusinessProfile>): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('business_profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}
