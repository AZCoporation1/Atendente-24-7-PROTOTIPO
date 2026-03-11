import { NextResponse } from 'next/server';
import { processMessage, createEmptyOrder } from '@/lib/engine';
import type { OrderState } from '@/lib/engine';
import { handleFollowupSchedule } from '@/lib/engine';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { getOrCreateConversation, saveMessage } from '@/lib/repositories/conversations';
import { isOpenAIConfigured } from '@/lib/env';

const FALLBACK_MESSAGES = {
  openai_down: [
    'Opa, desculpa! 😅 Nosso sistema tá com uma instabilidade temporária.',
    'Mas pode ficar tranquilo, já vamos resolver! Me manda sua mensagem de novo daqui a pouquinho? 🙏',
  ],
  generic: [
    'Tive um probleminha aqui, mas tô voltando! 😊',
    'Pode repetir sua mensagem? Prometo que respondo direitinho! 🍔',
  ],
  no_api_key: [
    'Olá! 👋 O sistema está em modo de demonstração.',
    'A chave da OpenAI ainda não foi configurada. Configure OPENAI_API_KEY nas variáveis de ambiente para ativar a IA.',
  ],
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      messages = [],
      businessSlug = 'x15',
      sessionId = 'demo',
      orderState,
    } = body;

    // Validate
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'messages array is required' },
        { status: 400 }
      );
    }

    // Check if OpenAI is configured
    if (!isOpenAIConfigured()) {
      console.warn('[Chat] OpenAI API key not configured — returning fallback');
      return NextResponse.json({
        messages: FALLBACK_MESSAGES.no_api_key,
        type: 'text',
        intent: 'system_notice',
        orderState: orderState || createEmptyOrder(),
        metadata: null,
      });
    }

    // Get/create conversation for persistence
    const business = await getBusinessBySlug(businessSlug).catch(() => null);
    let conversationId: string | undefined;

    if (business) {
      try {
        const conversation = await getOrCreateConversation(
          business.id,
          sessionId,
          'demo-web'
        );
        conversationId = conversation.id;

        // Save user message
        const lastUserMsg = messages[messages.length - 1];
        if (lastUserMsg?.role === 'user') {
          await saveMessage(conversation.id, 'user', lastUserMsg.content);
        }
      } catch (e) {
        console.error('[Chat] Conversation save error:', e);
      }
    }

    // Parse order state from frontend
    const currentOrder: OrderState = orderState
      ? {
          items: orderState.items || [],
          fulfillment_type: orderState.fulfillment_type || null,
          address_text: orderState.address_text || null,
          payment_method: orderState.payment_method || null,
          needs_change: orderState.needs_change || false,
          change_for: orderState.change_for || null,
          customer_name: orderState.customer_name || null,
          notes: orderState.notes || null,
          status: orderState.status || 'empty',
        }
      : createEmptyOrder();

    // ===================================
    // MAIN ENGINE CALL
    // ===================================
    const result = await processMessage({
      messages,
      businessSlug,
      sessionId,
      currentOrder,
      conversationId,
    });

    // Save assistant messages
    if (business && conversationId) {
      try {
        for (const msg of result.messages) {
          await saveMessage(conversationId, 'assistant', msg);
        }
      } catch (e) {
        console.error('[Chat] Message save error:', e);
      }

      // Schedule follow-up if needed
      if (result.shouldScheduleFollowup && result.followupSeconds > 0) {
        try {
          await handleFollowupSchedule(
            business.id,
            conversationId,
            result.followupSeconds
          );
        } catch (e) {
          console.error('[Chat] Follow-up schedule error:', e);
        }
      }
    }

    return NextResponse.json({
      messages: result.messages,
      type: result.type,
      intent: result.intent,
      orderState: result.orderState,
      metadata: result.metadata || null,
    });
  } catch (error) {
    console.error('[Chat API] Error:', error);

    // Determine fallback based on error type
    const errMsg = error instanceof Error ? error.message : '';
    const isOpenAIError = errMsg.includes('OpenAI') || errMsg.includes('429') ||
      errMsg.includes('timeout') || errMsg.includes('ECONNREFUSED');

    return NextResponse.json({
      messages: isOpenAIError ? FALLBACK_MESSAGES.openai_down : FALLBACK_MESSAGES.generic,
      type: 'text',
      intent: 'error_fallback',
      orderState: null,
      metadata: null,
    });
  }
}

