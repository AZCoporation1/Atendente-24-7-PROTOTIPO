// ============================================================
// X15 — Follow-up Engine
// Handles timed follow-ups when customer goes silent
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';

const FOLLOWUP_MESSAGES = [
  'Conseguiu decidir? Se quiser eu já monto seu pedido 😊',
  'Se preferir, posso te sugerir uma combinação da X15.',
  'Se quiser finalizar, me manda os itens e eu organizo aqui.',
  'Opa, ainda tá por aí? Posso te ajudar com algo? 😊',
  'Ficou com alguma dúvida? Me manda que te ajudo!',
];

/**
 * Pick a random follow-up message.
 */
export function pickFollowupMessage(): string {
  return FOLLOWUP_MESSAGES[Math.floor(Math.random() * FOLLOWUP_MESSAGES.length)];
}

/**
 * Schedule a follow-up job in the database.
 */
export async function scheduleFollowup(
  businessId: string,
  conversationId: string,
  delaySeconds: number
): Promise<string | null> {
  const supabase = createServerSupabase();

  // Check how many follow-ups exist for this conversation
  const { count } = await supabase
    .from('followup_jobs')
    .select('*', { count: 'exact', head: true })
    .eq('conversation_id', conversationId)
    .in('status', ['pending', 'sent']);

  if ((count || 0) >= 2) {
    // Max 2 follow-ups per conversation
    return null;
  }

  const dueAt = new Date(Date.now() + delaySeconds * 1000).toISOString();

  const { data, error } = await supabase
    .from('followup_jobs')
    .insert({
      conversation_id: conversationId,
      business_id: businessId,
      due_at: dueAt,
      status: 'pending',
      prompt_context: pickFollowupMessage(),
    })
    .select('id')
    .single();

  if (error) {
    console.error('[FollowupEngine] Schedule error:', error);
    return null;
  }

  return data?.id || null;
}

/**
 * Cancel all pending follow-ups for a conversation.
 * Called whenever the customer sends a new message.
 */
export async function cancelPendingFollowups(conversationId: string): Promise<number> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('followup_jobs')
    .update({
      status: 'canceled',
      canceled_reason: 'new_message',
      updated_at: new Date().toISOString(),
    })
    .eq('conversation_id', conversationId)
    .eq('status', 'pending')
    .select('id');

  return data?.length || 0;
}

/**
 * Get pending follow-ups that are due.
 */
export async function getDueFollowups(businessId: string): Promise<Array<{
  id: string;
  conversation_id: string;
  prompt_context: string;
}>> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('followup_jobs')
    .select('id, conversation_id, prompt_context')
    .eq('business_id', businessId)
    .eq('status', 'pending')
    .lte('due_at', new Date().toISOString())
    .order('due_at')
    .limit(10);

  return (data || []) as Array<{
    id: string;
    conversation_id: string;
    prompt_context: string;
  }>;
}

/**
 * Mark a follow-up as sent.
 */
export async function markFollowupSent(followupId: string, messageId: string): Promise<void> {
  const supabase = createServerSupabase();
  await supabase
    .from('followup_jobs')
    .update({
      status: 'sent',
      sent_message_id: messageId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', followupId);
}
