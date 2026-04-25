import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@/lib/supabase';
import { getPusherServer, getBoardChannel, PUSHER_EVENTS } from '@/lib/pusher-server';

const createItemSchema = z.object({
  columnId: z.string().uuid().optional(),
  boardSlug: z.string(),
  content: z.string().min(1).max(500),
  userId: z.string(),
  userName: z.string(),
  positionX: z.number().optional(),
  positionY: z.number().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createItemSchema.parse(body);

    const supabase = createServerClient();

    let columnId = validated.columnId;
    
    if (!columnId) {
      const { data: columns } = await supabase
        .from('columns')
        .select('id')
        .eq('board_id', (await supabase.from('boards').select('id').eq('slug', validated.boardSlug).single()).data?.id)
        .limit(1);
      
      if (columns && columns.length > 0) {
        columnId = columns[0].id;
      } else {
        return NextResponse.json({ error: 'No columns found' }, { status: 400 });
      }
    }

    const { data: item, error } = await supabase
      .from('items')
      .insert({
        column_id: columnId,
        user_id: validated.userId,
        user_name: validated.userName,
        content: validated.content,
        votes: 0,
        position: 0,
        position_x: validated.positionX ?? Math.random() * 400 + 100,
        position_y: validated.positionY ?? Math.random() * 300 + 100,
      })
      .select()
      .single();

    if (error) {
      console.error('Item creation error:', error);
      return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
    }

    const pusher = getPusherServer();
    await pusher.trigger(getBoardChannel(validated.boardSlug), PUSHER_EVENTS.ITEM_CREATED, item);

    return NextResponse.json(item);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Item creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const updateItemSchema = z.object({
  itemId: z.string().uuid(),
  content: z.string().min(1).max(500).optional(),
  columnId: z.string().uuid().optional(),
  boardSlug: z.string(),
  positionX: z.number().optional(),
  positionY: z.number().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = updateItemSchema.parse(body);

    const supabase = createServerClient();
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (validated.content) updates.content = validated.content;
    if (validated.columnId) updates.column_id = validated.columnId;
    if (validated.positionX !== undefined) updates.position_x = validated.positionX;
    if (validated.positionY !== undefined) updates.position_y = validated.positionY;

    const { data: item, error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', validated.itemId)
      .select()
      .single();

    if (error) {
      console.error('Item update error:', error);
      return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
    }

    const pusher = getPusherServer();
    await pusher.trigger(
      getBoardChannel(validated.boardSlug),
      validated.columnId ? PUSHER_EVENTS.ITEM_MOVED : PUSHER_EVENTS.ITEM_UPDATED,
      item
    );

    return NextResponse.json(item);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Item update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const deleteItemSchema = z.object({
  itemId: z.string().uuid(),
  boardSlug: z.string(),
});

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = deleteItemSchema.parse(body);

    const supabase = createServerClient();

    const { error } = await supabase.from('items').delete().eq('id', validated.itemId);

    if (error) {
      console.error('Item deletion error:', error);
      return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
    }

    const pusher = getPusherServer();
    await pusher.trigger(getBoardChannel(validated.boardSlug), PUSHER_EVENTS.ITEM_DELETED, {
      itemId: validated.itemId,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Item deletion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
