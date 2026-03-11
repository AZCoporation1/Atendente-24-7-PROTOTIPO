import { NextResponse } from 'next/server';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { getOrders } from '@/lib/repositories/orders';

export async function GET() {
  try {
    const business = await getBusinessBySlug('x15');
    if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });

    const orders = await getOrders(business.id);
    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
