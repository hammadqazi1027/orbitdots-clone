import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@/lib/supabase';
import { getPusherServer, getBoardChannel, PUSHER_EVENTS } from '@/lib/pusher-server';

const voteSchema = z.object({
  itemId: z.string().uuid(),
  boardSlug: z.string(),
  userId: z.string(),
  action: z.enum(['add', 'remove']),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = voteSchema.parse(body);

    const supabase = createServerClient();

    const { data: item } = await supabase
      .from('items')
      .select('id, votes, column_id')
      .eq('id', validated.itemId)
      .single();

    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    if (validated.action === 'add') {
      const { data: existingVote } = await supabase
        .from('votes')
        .select('id')
        .eq('item_id', validated.itemId)
        .eq('user_id', validated.userId)
        .single();

      if (existingVote) {
        return NextResponse.json({ error: 'Already voted' }, { status: 400 });
      }

      await supabase.from('votes').insert({
        item_id: validated.itemId,
        user_id: validated.userId,
      });

      const { data: updatedItem, error } = await supabase
        .from('items')
        .update({
          votes: item.votes + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', validated.itemId)
        .select()
        .single();

      if (error) {
        console.error('Vote add error:', error);
        return NextResponse.json({ error: 'Failed to add vote' }, { status: 500 });
      }

      const pusher = getPusherServer();
      await pusher.trigger(getBoardChannel(validated.boardSlug), PUSHER_EVENTS.VOTE_UPDATED, {
        itemId: updatedItem.id,
        votes: updatedItem.votes,
      });

      return NextResponse.json(updatedItem);
    }

    const { data: existingVote } = await supabase
      .from('votes')
      .select('id')
      .eq('item_id', validated.itemId)
      .eq('user_id', validated.userId)
      .single();

    if (!existingVote) {
      return NextResponse.json({ error: 'No vote to remove' }, { status: 400 });
    }

    await supabase.from('votes').delete().eq('id', existingVote.id);

    const { data: updatedItem, error } = await supabase
      .from('items')
      .update({
        votes: Math.max(0, item.votes - 1),
        updated_at: new Date().toISOString(),
      })
      .eq('id', validated.itemId)
      .select()
      .single();

    if (error) {
      console.error('Vote remove error:', error);
      return NextResponse.json({ error: 'Failed to remove vote' }, { status: 500 });
    }

    const pusher = getPusherServer();
    await pusher.trigger(getBoardChannel(validated.boardSlug), PUSHER_EVENTS.VOTE_UPDATED, {
      itemId: updatedItem.id,
      votes: updatedItem.votes,
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Vote error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
