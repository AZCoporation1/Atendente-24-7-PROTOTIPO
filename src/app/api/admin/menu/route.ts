import { NextResponse } from 'next/server';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { getMenuItems, getAllMenuCategories, upsertMenuItem, deleteMenuItem, toggleMenuItemAvailability } from '@/lib/repositories/menu';

export async function GET() {
  try {
    const business = await getBusinessBySlug('x15');
    if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });

    const [items, categories] = await Promise.all([
      getMenuItems(business.id, false), // Get ALL items including inactive
      getAllMenuCategories(business.id),
    ]);

    return NextResponse.json({ items, categories });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const item = await request.json();
    const business = await getBusinessBySlug('x15');
    if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });

    const id = await upsertMenuItem(business.id, {
      ...item,
      business_id: business.id,
    });

    if (!id) return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
    return NextResponse.json({ success: true, id });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const item = await request.json();

    // Handle toggle
    if (item.id && item.is_available !== undefined && Object.keys(item).length <= 3) {
      const success = await toggleMenuItemAvailability(item.id, item.is_available);
      return NextResponse.json({ success });
    }

    const business = await getBusinessBySlug('x15');
    if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });

    const id = await upsertMenuItem(business.id, item);
    if (!id) return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();
    const success = await deleteMenuItem(id);
    if (!success) return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
