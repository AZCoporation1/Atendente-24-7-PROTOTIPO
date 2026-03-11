import { NextResponse } from 'next/server';
import { getBusinessBySlug } from '@/lib/repositories/business';
import { getDueFollowups, markFollowupSent, pickFollowupMessage } from '@/lib/engine';

/**
 * GET /api/chat/followup?conversationId=xxx
 * Polls for due follow-up messages.
 * Frontend calls this every ~10 seconds when idle.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return NextResponse.json({ followups: [] });
    }

    const business = await getBusinessBySlug('x15');
    if (!business) {
      return NextResponse.json({ followups: [] });
    }

    const dueFollowups = await getDueFollowups(business.id);

    // Filter to this conversation
    const forConversation = dueFollowups.filter(
      (f) => f.conversation_id === conversationId
    );

    if (forConversation.length === 0) {
      return NextResponse.json({ followups: [] });
    }

    // Process the first due followup
    const followup = forConversation[0];
    const message = followup.prompt_context || pickFollowupMessage();

    // Mark as sent
    await markFollowupSent(followup.id, 'client-rendered');

    return NextResponse.json({
      followups: [{ id: followup.id, message }],
    });
  } catch (error) {
    console.error('[Followup Poll] Error:', error);
    return NextResponse.json({ followups: [] });
  }
}
