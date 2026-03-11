// ============================================================
// X15 — Orders Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { DbOrder, DbOrderItem } from '@/types/database';

export async function createOrder(
  businessId: string,
  conversationId: string | null,
  orderData: {
    items: Array<{ name: string; qty: number; price: number; notes?: string; addons?: Array<{ group_name: string; option_name: string; price: number }> }>;
    delivery_type: string;
    address?: string;
    payment_method: string;
    needs_change?: boolean;
    change_for?: number;
    notes?: string;
    customer_name?: string;
  }
): Promise<{ order: DbOrder; orderNumber: string; etaMinutes: number } | null> {
  const supabase = createServerSupabase();

  // Generate order number via DB function
  const { data: orderNumResult } = await supabase.rpc('function_generate_demo_order_number', { p_business_slug: 'x15' });
  const orderNumber = orderNumResult || `X15-${Date.now() % 10000}`;

  // Pick ETA via DB function
  const { data: etaResult } = await supabase.rpc('function_pick_demo_eta', { p_business_slug: 'x15' });
  const etaMinutes = etaResult || 40;

  // Calculate totals
  const subtotal = orderData.items.reduce((sum, item) => {
    let itemTotal = item.qty * item.price;
    if (item.addons) {
      itemTotal += item.addons.reduce((a, addon) => a + addon.price, 0) * item.qty;
    }
    return sum + itemTotal;
  }, 0);

  // Create order
  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      business_id: businessId,
      conversation_id: conversationId,
      order_status: 'simulated',
      customer_name: orderData.customer_name || null,
      fulfillment_type: orderData.delivery_type,
      address_text: orderData.address || null,
      payment_method: orderData.payment_method,
      needs_change: orderData.needs_change || false,
      change_for: orderData.change_for || null,
      subtotal,
      total: subtotal,
      notes: orderData.notes || null,
      eta_mode: 'demo',
      eta_minutes: etaMinutes,
      demo_order_number: orderNumber,
      confirmed_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !order) {
    console.error('Create order error:', error);
    return null;
  }

  // Create order items
  const orderItems = orderData.items.map((item) => ({
    order_id: order.id,
    item_name: item.name,
    unit_price: item.price,
    quantity: item.qty,
    line_total: item.qty * item.price,
    notes: item.notes || null,
    selected_addons: item.addons || null,
  }));

  await supabase.from('order_items').insert(orderItems);

  return {
    order: order as DbOrder,
    orderNumber,
    etaMinutes,
  };
}

export async function getOrders(businessId: string, limit = 50): Promise<DbOrder[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data || []) as DbOrder[];
}

export async function getOrderById(orderId: string): Promise<DbOrder | null> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('id', orderId)
    .single();
  return data as DbOrder | null;
}
