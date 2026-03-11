import { NextResponse } from 'next/server';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { getActiveAgentConfig, getDemoRuntimeSettings } from '@/lib/repositories/agent';
import { getAdminSettings, upsertAdminSetting } from '@/lib/repositories/settings';

export async function GET() {
  try {
    const business = await getBusinessBySlug('x15');
    if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });

    const [settings, agentConfig, runtime] = await Promise.all([
      getAdminSettings(business.id),
      getActiveAgentConfig(business.id),
      getDemoRuntimeSettings(business.id),
    ]);

    return NextResponse.json({
      settings,
      agentConfig,
      runtime,
      business,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { key, value } = await request.json();
    const business = await getBusinessBySlug('x15');
    if (!business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });

    const success = await upsertAdminSetting(business.id, key, value);
    if (!success) return NextResponse.json({ error: 'Failed to save' }, { status: 500 });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
