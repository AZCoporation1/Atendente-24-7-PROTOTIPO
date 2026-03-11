import { NextResponse } from 'next/server';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { createOrder } from '@/lib/repositories/orders';
import { orderConfirmSchema } from '@/lib/validators';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderConfirmSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid order data', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { businessSlug, conversationId, ...orderData } = parsed.data;

    // Get business
    const business = await getBusinessBySlug(businessSlug);
    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    // Create order (uses DB functions for order number + ETA)
    const result = await createOrder(
      business.id,
      conversationId || null,
      {
        items: orderData.items.map((i) => ({
          name: i.name,
          qty: i.qty,
          price: i.price,
          notes: i.notes,
          addons: i.addons,
        })),
        delivery_type: orderData.delivery_type,
        address: orderData.address,
        payment_method: orderData.payment_method,
        needs_change: orderData.needs_change,
        change_for: orderData.change_for,
        notes: orderData.notes,
        customer_name: orderData.customer_name,
      }
    );

    if (!result) {
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    return NextResponse.json({
      orderNumber: result.orderNumber,
      etaMinutes: result.etaMinutes,
      status: 'simulated',
      total: result.order.total,
      orderId: result.order.id,
    });
  } catch (error) {
    console.error('Order confirmation error:', error);
    return NextResponse.json(
      { error: 'Failed to confirm order' },
      { status: 500 }
    );
  }
}
