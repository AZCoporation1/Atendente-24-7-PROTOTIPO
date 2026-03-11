// ============================================================
// X15 — Structured Output Types
// Types for the structured JSON output from GPT-4o
// ============================================================

export type ConversationIntent =
  | 'greeting'
  | 'browse_menu'
  | 'ask_hours'
  | 'ask_location'
  | 'ask_delivery'
  | 'ask_payment'
  | 'start_order'
  | 'add_item'
  | 'remove_item'
  | 'update_item'
  | 'confirm_order'
  | 'unknown_info'
  | 'casual'
  | 'farewell';

export interface OrderPatch {
  customer_name?: string | null;
  fulfillment_type?: 'retirada' | 'entrega' | null;
  address_text?: string | null;
  payment_method?: string | null;
  needs_change?: boolean | null;
  change_for?: number | null;
  notes?: string | null;
  items?: OrderPatchItem[];
}

export interface OrderPatchItem {
  name: string;
  slug?: string;
  qty: number;
  price: number;
  notes?: string;
  addons?: Array<{
    group_name: string;
    option_name: string;
    price: number;
  }>;
}

export interface StructuredAgentResponse {
  assistant_messages: string[];
  intent: ConversationIntent;
  should_update_order: boolean;
  order_patch: OrderPatch;
  missing_fields: string[];
  should_schedule_followup: boolean;
  followup_in_seconds: number;
  should_generate_demo_order: boolean;
  eta_minutes: number | null;
  confidence: number;
}

/**
 * Parse the raw GPT response as structured output.
 * GPT is instructed to respond ONLY with JSON, but may still produce
 * text before or after the JSON. This handles all edge cases.
 */
export function parseStructuredResponse(raw: string): StructuredAgentResponse | null {
  // Try to extract JSON from the response
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;

  try {
    const parsed = JSON.parse(jsonMatch[0]);

    // Validate required fields exist
    if (!parsed.assistant_messages || !Array.isArray(parsed.assistant_messages)) {
      return null;
    }

    // Normalize and fill defaults
    return {
      assistant_messages: parsed.assistant_messages.filter((m: string) => m && m.trim()),
      intent: parsed.intent || 'casual',
      should_update_order: parsed.should_update_order ?? false,
      order_patch: parsed.order_patch || {},
      missing_fields: parsed.missing_fields || [],
      should_schedule_followup: parsed.should_schedule_followup ?? false,
      followup_in_seconds: parsed.followup_in_seconds || 30,
      should_generate_demo_order: parsed.should_generate_demo_order ?? false,
      eta_minutes: parsed.eta_minutes || null,
      confidence: parsed.confidence || 0.8,
    };
  } catch (e) {
    console.error('[parseStructuredResponse] JSON parse error:', e);
    return null;
  }
}

/**
 * The structured output format instructions to inject
 * into the system prompt.
 */
export const STRUCTURED_OUTPUT_INSTRUCTIONS = `
## FORMATO OBRIGATÓRIO DE RESPOSTA (JSON)
Você DEVE responder EXCLUSIVAMENTE com um JSON válido, sem nenhum texto fora do JSON.
O JSON deve seguir este formato EXATO:

{
  "assistant_messages": [
    "mensagem 1 (curta, até 200 chars)",
    "mensagem 2 (se necessário)"
  ],
  "intent": "<intent>",
  "should_update_order": false,
  "order_patch": {
    "customer_name": null,
    "fulfillment_type": null,
    "address_text": null,
    "payment_method": null,
    "needs_change": null,
    "change_for": null,
    "notes": null,
    "items": []
  },
  "missing_fields": [],
  "should_schedule_followup": true,
  "followup_in_seconds": 30,
  "should_generate_demo_order": false,
  "eta_minutes": null,
  "confidence": 0.9
}

### Regras de Preenchimento:
- **assistant_messages**: Array de strings. Cada string é uma mensagem separada (estilo WhatsApp). Mensagens comuns: até 200 chars. Para cardápio ou resumo de pedido: dividir em múltiplas mensagens curtas.
- **intent**: Uma dessas: greeting, browse_menu, ask_hours, ask_location, ask_delivery, ask_payment, start_order, add_item, remove_item, update_item, confirm_order, unknown_info, casual, farewell
- **should_update_order**: true se o pedido mudou (item adicionado, removido, etc.)
- **order_patch**: Se should_update_order=true, inclua os campos atualizados. items é um array de {name, qty, price, notes, addons}
- **missing_fields**: Array de campos faltantes para fechar o pedido: ["fulfillment_type", "payment_method", "address_text", "customer_name", "notes"]
- **should_schedule_followup**: true se o cliente pode ficar em silêncio e precisa de follow-up
- **should_generate_demo_order**: true SOMENTE quando o cliente disse "sim" para a confirmação final
- **eta_minutes**: Só preencher se should_generate_demo_order=true
- **confidence**: 0.0 a 1.0, sua confiança na interpretação

IMPORTANTE: Responda EXCLUSIVAMENTE com o JSON. Sem texto antes ou depois.`;
