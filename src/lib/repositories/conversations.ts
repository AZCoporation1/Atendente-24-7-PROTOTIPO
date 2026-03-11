// ============================================================
// X15 — Conversations Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { Conversation, DbMessage } from '@/types/database';

export async function getOrCreateConversation(
  businessId: string,
  sessionName: string,
  channel = 'demo-web'
): Promise<Conversation> {
  const supabase = createServerSupabase();

  // Try to find existing active conversation
  const { data: existing } = await supabase
    .from('conversations')
    .select('*')
    .eq('business_id', businessId)
    .eq('session_name', sessionName)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (existing) return existing as Conversation;

  // Create new conversation
  const { data: created } = await supabase
    .from('conversations')
    .insert({
      business_id: businessId,
      session_name: sessionName,
      channel,
      status: 'active',
    })
    .select()
    .single();

  return created as Conversation;
}

export async function saveMessage(
  conversationId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  messageType = 'text',
  extras?: {
    transcript?: string;
    media_url?: string;
    extracted_json?: Record<string, unknown>;
    token_usage?: Record<string, number>;
    chunk_index?: number;
    grouped_response_id?: string;
  }
): Promise<DbMessage | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      role,
      message_type: messageType,
      content,
      transcript: extras?.transcript || null,
      media_url: extras?.media_url || null,
      extracted_json: extras?.extracted_json || null,
      token_usage: extras?.token_usage || null,
      chunk_index: extras?.chunk_index || 0,
      grouped_response_id: extras?.grouped_response_id || null,
    })
    .select()
    .single();

  if (error) console.error('Save message error:', error);

  // Update conversation timestamps
  const timeField = role === 'user' ? 'last_user_message_at' : 'last_agent_message_at';
  await supabase
    .from('conversations')
    .update({ [timeField]: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  return data as DbMessage | null;
}

export async function getConversationMessages(conversationId: string): Promise<DbMessage[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });
  return (data || []) as DbMessage[];
}

export async function getConversations(businessId: string, limit = 50): Promise<Conversation[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('conversations')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data || []) as Conversation[];
}

export async function updateConversation(id: string, updates: Partial<Conversation>): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('conversations')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}
