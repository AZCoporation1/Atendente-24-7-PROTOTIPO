// ============================================================
// X15 — Unit Tests: Order Engine
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  createEmptyOrder,
  applyOrderPatch,
  calculateSubtotal,
  getMissingFields,
  orderStateToContext,
} from '@/lib/engine/order-engine';

describe('createEmptyOrder', () => {
  it('should return an empty order with all fields null/empty', () => {
    const order = createEmptyOrder();
    expect(order.items).toEqual([]);
    expect(order.status).toBe('empty');
    expect(order.fulfillment_type).toBeNull();
    expect(order.payment_method).toBeNull();
    expect(order.customer_name).toBeNull();
  });
});

describe('calculateSubtotal', () => {
  it('should return 0 for empty order', () => {
    expect(calculateSubtotal(createEmptyOrder())).toBe(0);
  });

  it('should calculate subtotal for simple items', () => {
    const order = createEmptyOrder();
    order.items = [
      { name: 'X-Carne', qty: 2, price: 22 },
      { name: 'Coca-Cola 1L', qty: 1, price: 10 },
    ];
    expect(calculateSubtotal(order)).toBe(54); // 2*22 + 1*10
  });

  it('should include addons in subtotal', () => {
    const order = createEmptyOrder();
    order.items = [
      {
        name: 'X-Carne', qty: 1, price: 22,
        addons: [
          { group_name: 'Complementos', option_name: 'Batata', price: 8 },
          { group_name: 'Complementos', option_name: 'Maionese', price: 1 },
        ],
      },
    ];
    // 22 + (8+1)*1 = 31
    expect(calculateSubtotal(order)).toBe(31);
  });

  it('should multiply addons by item qty', () => {
    const order = createEmptyOrder();
    order.items = [
      {
        name: 'X-Carne', qty: 3, price: 22,
        addons: [
          { group_name: 'Complementos', option_name: 'Batata', price: 8 },
        ],
      },
    ];
    // 3*22 + 8*3 = 66 + 24 = 90
    expect(calculateSubtotal(order)).toBe(90);
  });
});

describe('getMissingFields', () => {
  it('should return all fields for empty order', () => {
    const missing = getMissingFields(createEmptyOrder());
    expect(missing).toContain('items');
    expect(missing).toContain('fulfillment_type');
    expect(missing).toContain('payment_method');
  });

  it('should require address_text for delivery', () => {
    const order = createEmptyOrder();
    order.items = [{ name: 'X-Carne', qty: 1, price: 22 }];
    order.fulfillment_type = 'entrega';
    const missing = getMissingFields(order);
    expect(missing).toContain('address_text');
    expect(missing).not.toContain('fulfillment_type');
  });

  it('should not require address_text for pickup', () => {
    const order = createEmptyOrder();
    order.items = [{ name: 'X-Carne', qty: 1, price: 22 }];
    order.fulfillment_type = 'retirada';
    order.payment_method = 'PIX';
    const missing = getMissingFields(order);
    expect(missing).not.toContain('address_text');
    expect(missing).toHaveLength(0);
  });
});

describe('applyOrderPatch', () => {
  it('should add items from patch', () => {
    const order = createEmptyOrder();
    const updated = applyOrderPatch(order, {
      items: [{ name: 'X-Carne', qty: 2, price: 22 }],
    });
    expect(updated.items).toHaveLength(1);
    expect(updated.items[0].name).toBe('X-Carne');
    expect(updated.status).toBe('building');
  });

  it('should set fulfillment_type from patch', () => {
    const order = createEmptyOrder();
    order.items = [{ name: 'X-Carne', qty: 1, price: 22 }];
    const updated = applyOrderPatch(order, { fulfillment_type: 'retirada' });
    expect(updated.fulfillment_type).toBe('retirada');
  });

  it('should advance to reviewing when items + fulfillment + payment set', () => {
    const order = createEmptyOrder();
    let updated = applyOrderPatch(order, {
      items: [{ name: 'X-Carne', qty: 1, price: 22 }],
      fulfillment_type: 'retirada',
      payment_method: 'PIX',
    });
    expect(updated.status).toBe('reviewing');
  });

  it('should not overwrite fields with null/undefined patch values', () => {
    const order = createEmptyOrder();
    order.customer_name = 'João';
    const updated = applyOrderPatch(order, { customer_name: undefined });
    expect(updated.customer_name).toBe('João');
  });
});

describe('orderStateToContext', () => {
  it('should return empty message for empty order', () => {
    const ctx = orderStateToContext(createEmptyOrder());
    expect(ctx).toBe('Nenhum pedido em andamento.');
  });

  it('should include items and subtotal', () => {
    const order = createEmptyOrder();
    order.items = [{ name: 'X-Carne', qty: 2, price: 22 }];
    order.status = 'building';
    const ctx = orderStateToContext(order);
    expect(ctx).toContain('2x X-Carne');
    expect(ctx).toContain('R$ 44.00');
  });
});
