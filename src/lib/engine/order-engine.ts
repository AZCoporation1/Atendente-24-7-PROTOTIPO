// ============================================================
// X15 — Order Engine
// Manages order state throughout a conversation
// ============================================================

import type { OrderPatch, OrderPatchItem } from './structured-output';

export interface OrderState {
  items: OrderPatchItem[];
  fulfillment_type: 'retirada' | 'entrega' | null;
  address_text: string | null;
  payment_method: string | null;
  needs_change: boolean;
  change_for: number | null;
  customer_name: string | null;
  notes: string | null;
  status: 'empty' | 'building' | 'reviewing' | 'confirmed';
}

export function createEmptyOrder(): OrderState {
  return {
    items: [],
    fulfillment_type: null,
    address_text: null,
    payment_method: null,
    needs_change: false,
    change_for: null,
    customer_name: null,
    notes: null,
    status: 'empty',
  };
}

/**
 * Apply an order patch from the structured response
 * to the current order state.
 */
export function applyOrderPatch(current: OrderState, patch: OrderPatch): OrderState {
  const updated = { ...current };

  if (patch.fulfillment_type !== undefined && patch.fulfillment_type !== null) {
    updated.fulfillment_type = patch.fulfillment_type;
  }
  if (patch.address_text !== undefined && patch.address_text !== null) {
    updated.address_text = patch.address_text;
  }
  if (patch.payment_method !== undefined && patch.payment_method !== null) {
    updated.payment_method = patch.payment_method;
  }
  if (patch.needs_change !== undefined && patch.needs_change !== null) {
    updated.needs_change = patch.needs_change;
  }
  if (patch.change_for !== undefined && patch.change_for !== null) {
    updated.change_for = patch.change_for;
  }
  if (patch.customer_name !== undefined && patch.customer_name !== null) {
    updated.customer_name = patch.customer_name;
  }
  if (patch.notes !== undefined && patch.notes !== null) {
    updated.notes = patch.notes;
  }

  // For items, replace the full list if patch has items
  if (patch.items && patch.items.length > 0) {
    updated.items = patch.items;
    updated.status = 'building';
  }

  // Update status based on completeness
  if (updated.items.length > 0) {
    if (updated.fulfillment_type && updated.payment_method) {
      updated.status = 'reviewing';
    } else {
      updated.status = 'building';
    }
  }

  return updated;
}

/**
 * Calculate the order subtotal.
 */
export function calculateSubtotal(order: OrderState): number {
  return order.items.reduce((total, item) => {
    let itemTotal = item.qty * item.price;
    if (item.addons) {
      const addonTotal = item.addons.reduce((sum, addon) => sum + addon.price, 0);
      itemTotal += addonTotal * item.qty;
    }
    return total + itemTotal;
  }, 0);
}

/**
 * Get the list of missing fields needed to complete the order.
 */
export function getMissingFields(order: OrderState): string[] {
  const missing: string[] = [];
  if (order.items.length === 0) missing.push('items');
  if (!order.fulfillment_type) missing.push('fulfillment_type');
  if (order.fulfillment_type === 'entrega' && !order.address_text) missing.push('address_text');
  if (!order.payment_method) missing.push('payment_method');
  return missing;
}

/**
 * Serialize order state for injection into the prompt context.
 */
export function orderStateToContext(order: OrderState): string {
  if (order.items.length === 0) {
    return 'Nenhum pedido em andamento.';
  }

  const lines: string[] = [`Status do pedido: ${order.status}`];

  for (const item of order.items) {
    let line = `- ${item.qty}x ${item.name} (R$ ${item.price.toFixed(2)})`;
    if (item.addons && item.addons.length > 0) {
      const addonText = item.addons.map((a) => `+${a.option_name}`).join(', ');
      line += ` [${addonText}]`;
    }
    if (item.notes) line += ` — ${item.notes}`;
    lines.push(line);
  }

  const subtotal = calculateSubtotal(order);
  lines.push(`Subtotal: R$ ${subtotal.toFixed(2)}`);

  if (order.fulfillment_type) {
    lines.push(`Tipo: ${order.fulfillment_type}`);
    if (order.address_text) lines.push(`Endereço: ${order.address_text}`);
  }
  if (order.payment_method) {
    lines.push(`Pagamento: ${order.payment_method}`);
    if (order.needs_change && order.change_for) {
      lines.push(`Troco para: R$ ${order.change_for.toFixed(2)}`);
    }
  }
  if (order.notes) lines.push(`Observações: ${order.notes}`);

  const missing = getMissingFields(order);
  if (missing.length > 0) {
    lines.push(`Faltando: ${missing.join(', ')}`);
  }

  return lines.join('\n');
}
