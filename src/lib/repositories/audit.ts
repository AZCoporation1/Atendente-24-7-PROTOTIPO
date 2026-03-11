// ============================================================
// X15 — Audit Log Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { AuditLog } from '@/types/database';

export async function logAuditEvent(
  businessId: string,
  actor: string,
  action: string,
  payload: Record<string, unknown> = {}
): Promise<void> {
  const supabase = createServerSupabase();
  await supabase.from('audit_logs').insert({
    business_id: businessId,
    actor,
    action,
    payload,
  });
}

export async function getAuditLogs(businessId: string, limit = 100): Promise<AuditLog[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('audit_logs')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data || []) as AuditLog[];
}
