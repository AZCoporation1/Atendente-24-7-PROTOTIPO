// ============================================================
// X15 — Conversation Engine (Main Orchestrator)
// The core AI engine that processes messages and produces
// structured multi-message responses
// ============================================================

import { openai } from '@/lib/openai';
import { buildSystemPrompt } from '@/lib/prompts';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { createOrder } from '@/lib/repositories/orders';
import { splitAssistantResponse, cleanGptResponse } from './chunker';
import { parseStructuredResponse, STRUCTURED_OUTPUT_INSTRUCTIONS } from './structured-output';
import type { StructuredAgentResponse } from './structured-output';
import { createEmptyOrder, applyOrderPatch, orderStateToContext } from './order-engine';
import type { OrderState } from './order-engine';
import { scheduleFollowup, cancelPendingFollowups } from './followup';

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface EngineInput {
  messages: ConversationMessage[];
  businessSlug?: string;
  sessionId?: string;
  currentOrder?: OrderState;
  conversationId?: string;
}

export interface EngineOutput {
  messages: string[];
  type: 'text' | 'order_confirmed';
  intent: string;
  orderState: OrderState;
  metadata?: {
    orderNumber?: string;
    etaMinutes?: number;
    total?: number;
    orderId?: string;
    orderData?: Record<string, unknown>;
  };
  shouldScheduleFollowup: boolean;
  followupSeconds: number;
}

/**
 * Process a user message through the full conversational engine.
 *
 * Flow:
 * 1. Cancel any pending follow-ups (user is active)
 * 2. Build dynamic system prompt from DB
 * 3. Inject order state context
 * 4. Call GPT-4o with structured output instructions
 * 5. Parse structured response
 * 6. Apply order patches
 * 7. If order confirmed → generate demo order
 * 8. Split messages for WhatsApp-style delivery
 * 9. Schedule follow-up if needed
 */
export async function processMessage(input: EngineInput): Promise<EngineOutput> {
  const slug = input.businessSlug || 'x15';
  const currentOrder = input.currentOrder || createEmptyOrder();

  // 1. Cancel pending follow-ups (user is active)
  if (input.conversationId) {
    await cancelPendingFollowups(input.conversationId);
  }

  // 2. Build system prompt from DB
  const basePrompt = await buildSystemPrompt(slug);

  // 3. Inject order state + structured output instructions
  const orderContext = orderStateToContext(currentOrder);
  const systemPrompt = `${basePrompt}

## PEDIDO ATUAL DO CLIENTE
${orderContext}

${STRUCTURED_OUTPUT_INSTRUCTIONS}`;

  // 4. Call GPT-4o
  const openaiMessages = [
    { role: 'system' as const, content: systemPrompt },
    ...input.messages.map((m) => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content,
    })),
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: openaiMessages,
    temperature: 0.7,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  });

  const rawResponse = completion.choices[0]?.message?.content || '';

  // 5. Parse structured response
  const structured = parseStructuredResponse(rawResponse);

  if (!structured) {
    // Fallback: treat as plain text
    const cleaned = cleanGptResponse(rawResponse);
    const chunks = splitAssistantResponse(cleaned);
    return {
      messages: chunks.length > 0 ? chunks : ['Desculpe, tive um probleminha. Pode repetir? 😅'],
      type: 'text',
      intent: 'casual',
      orderState: currentOrder,
      shouldScheduleFollowup: true,
      followupSeconds: 30,
    };
  }

  // 6. Apply order patches
  let updatedOrder = currentOrder;
  if (structured.should_update_order && structured.order_patch) {
    updatedOrder = applyOrderPatch(currentOrder, structured.order_patch);
  }

  // 7. If order confirmed → generate demo order
  if (structured.should_generate_demo_order) {
    return await handleOrderConfirmation(
      slug,
      updatedOrder,
      structured,
      input.conversationId
    );
  }

  // 8. Process messages — they come pre-split from structured output
  const allMessages = structured.assistant_messages.flatMap((msg) =>
    splitAssistantResponse(cleanGptResponse(msg))
  );

  // 9. Schedule follow-up if needed
  let shouldFollowup = structured.should_schedule_followup;
  const followupSeconds = structured.followup_in_seconds || 30;

  // Don't schedule follow-up for farewells or confirmed orders
  if (structured.intent === 'farewell' || structured.intent === 'confirm_order') {
    shouldFollowup = false;
  }

  return {
    messages: allMessages.length > 0 ? allMessages : ['👍'],
    type: 'text',
    intent: structured.intent,
    orderState: updatedOrder,
    shouldScheduleFollowup: shouldFollowup,
    followupSeconds,
  };
}

/**
 * Handle full order confirmation flow:
 * 1. Create order in DB (uses DB functions for order# and ETA)
 * 2. Return confirmation messages
 */
async function handleOrderConfirmation(
  slug: string,
  order: OrderState,
  structured: StructuredAgentResponse,
  conversationId?: string
): Promise<EngineOutput> {
  const business = await getBusinessBySlug(slug);
  if (!business) {
    return {
      messages: ['Ops, não consegui processar o pedido. Tenta novamente? 🙏'],
      type: 'text',
      intent: 'confirm_order',
      orderState: order,
      shouldScheduleFollowup: false,
      followupSeconds: 0,
    };
  }

  // Create order in database
  const result = await createOrder(
    business.id,
    conversationId || null,
    {
      items: order.items.map((i) => ({
        name: i.name,
        qty: i.qty,
        price: i.price,
        notes: i.notes,
        addons: i.addons,
      })),
      delivery_type: order.fulfillment_type || 'retirada',
      address: order.address_text || undefined,
      payment_method: order.payment_method || 'não informado',
      needs_change: order.needs_change,
      change_for: order.change_for || undefined,
      notes: order.notes || undefined,
      customer_name: order.customer_name || undefined,
    }
  );

  if (!result) {
    return {
      messages: ['Ops, houve um erro ao gerar o pedido. Pode confirmar novamente? 🙏'],
      type: 'text',
      intent: 'confirm_order',
      orderState: order,
      shouldScheduleFollowup: false,
      followupSeconds: 0,
    };
  }

  // Get pre-confirmation messages from structured output
  const preMessages = structured.assistant_messages.flatMap((msg) =>
    splitAssistantResponse(cleanGptResponse(msg))
  );

  // Mark order as confirmed
  const confirmedOrder: OrderState = { ...order, status: 'confirmed' };

  return {
    messages: preMessages.length > 0 ? preMessages : ['Pedido gerado com sucesso! ✅'],
    type: 'order_confirmed',
    intent: 'confirm_order',
    orderState: confirmedOrder,
    metadata: {
      orderNumber: result.orderNumber,
      etaMinutes: result.etaMinutes,
      total: result.order.total,
      orderId: result.order.id,
      orderData: {
        items: order.items,
        delivery_type: order.fulfillment_type,
        address: order.address_text,
        payment_method: order.payment_method,
        needs_change: order.needs_change,
        change_for: order.change_for,
        notes: order.notes,
      },
    },
    shouldScheduleFollowup: false,
    followupSeconds: 0,
  };
}

/**
 * Generate a follow-up message for a silent customer.
 */
export async function generateFollowupMessage(
  businessId: string,
  conversationId: string,
  presetMessage: string
): Promise<{ message: string; followupId: string | null }> {
  // Just use the preset message (already human-like)
  return {
    message: presetMessage,
    followupId: null,
  };
}

/**
 * Process follow-up — schedule a new follow-up for a conversation.
 */
export async function handleFollowupSchedule(
  businessId: string,
  conversationId: string,
  delaySeconds: number
): Promise<string | null> {
  return await scheduleFollowup(businessId, conversationId, delaySeconds);
}
