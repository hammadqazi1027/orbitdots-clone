import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { createServerClient } from '@/lib/supabase';
import { BOARD_TYPE_CONFIG, type BoardType } from '@/lib/types';

const createBoardSchema = z.object({
  title: z.string().min(1).max(100),
  type: z.enum(['brainstorm', 'retro', 'qna', 'prioritization']),
  userName: z.string().min(1).max(50).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createBoardSchema.parse(body);

    const supabase = createServerClient();
    const slug = nanoid(8);

    const { data: board, error: boardError } = await supabase
      .from('boards')
      .insert({
        slug,
        title: validated.title,
        type: validated.type,
        settings: {
          voteLimit: 5,
          isAnonymous: false,
          isLocked: false,
          maxItems: 100,
        },
      })
      .select()
      .single();

    if (boardError) {
      console.error('Board creation error:', boardError);
      return NextResponse.json({ error: 'Failed to create board' }, { status: 500 });
    }

    const config = BOARD_TYPE_CONFIG[validated.type];
    const columns = config.defaultColumns.map((col, index) => ({
      board_id: board.id,
      title: col.title,
      color: col.color,
      position: index,
    }));

    const { error: columnsError } = await supabase.from('columns').insert(columns);

    if (columnsError) {
      console.error('Columns creation error:', columnsError);
      await supabase.from('boards').delete().eq('id', board.id);
      return NextResponse.json({ error: 'Failed to create columns' }, { status: 500 });
    }

    const { data: boardWithColumns } = await supabase
      .from('boards')
      .select('*, columns(*)')
      .eq('id', board.id)
      .single();

    return NextResponse.json(boardWithColumns);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Board creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');

  if (!slug) {
    return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
  }

  try {
    const supabase = createServerClient();

    const { data: board, error } = await supabase
      .from('boards')
      .select(
        `
        *,
        columns (
          *,
          items (
            *
          )
        )
      `
      )
      .eq('slug', slug)
      .single();

    if (error || !board) {
      return NextResponse.json({ error: 'Board not found' }, { status: 404 });
    }

    return NextResponse.json(board);
  } catch (error) {
    console.error('Board fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
