'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BoardToolbar } from '@/components/BoardToolbar';
import { CanvasBoard } from '@/components/CanvasBoard';
import { useAuth } from '@/lib/auth';
import { PUSHER_EVENTS, subscribeToBoard, unsubscribeFromBoard } from '@/lib/pusher-client';
import type { Board, BoardSettings, Column, Item } from '@/lib/types';

export default function BoardPage() {
  const params = useParams();
  const router = useRouter();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const { user, login, isLoading: authLoading } = useAuth();
  const [board, setBoard] = useState<Board | null>(null);
  const [columns, setColumns] = useState<Column[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [participantCount, setParticipantCount] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setItemFromEvent = useCallback((incoming: Item) => {
    setItems((prev) => {
      const exists = prev.some((item) => item.id === incoming.id);
      if (!exists) return [...prev, incoming];
      return prev.map((item) => (item.id === incoming.id ? incoming : item));
    });
  }, []);

  useEffect(() => {
    const fetchBoard = async () => {
      if (!slug) return;
      try {
        const response = await fetch(`/api/boards?slug=${slug}`);
        if (!response.ok) {
          setError(response.status === 404 ? 'Board not found' : 'Failed to load board');
          return;
        }

        const data: Board & { columns: (Column & { items: Item[] })[] } = await response.json();
        setBoard({
          id: data.id,
          slug: data.slug,
          title: data.title,
          type: data.type,
          settings: data.settings,
          created_at: data.created_at,
          updated_at: data.updated_at,
          created_by: data.created_by,
        });
        setColumns(data.columns);
        setItems(data.columns.flatMap((column) => column.items));
      } catch (err) {
        console.error('Error fetching board:', err);
        setError('Failed to load board');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBoard();
  }, [slug]);

  useEffect(() => {
    if (!authLoading && !user && slug) {
      const guestName = `Guest-${Math.random().toString(36).slice(2, 6)}`;
      login(guestName);
    }
  }, [authLoading, user, login, slug]);

  useEffect(() => {
    if (!slug || !board) return;

    const channel = subscribeToBoard(slug);

    channel.bind(PUSHER_EVENTS.ITEM_CREATED, (incoming: Item) => {
      setItems((prev) => (prev.some((item) => item.id === incoming.id) ? prev : [...prev, incoming]));
    });
    channel.bind(PUSHER_EVENTS.ITEM_UPDATED, (incoming: Item) => setItemFromEvent(incoming));
    channel.bind(PUSHER_EVENTS.ITEM_MOVED, (incoming: Item) => setItemFromEvent(incoming));
    channel.bind(PUSHER_EVENTS.ITEM_DELETED, ({ itemId }: { itemId: string }) => {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    });
    channel.bind(PUSHER_EVENTS.VOTE_UPDATED, ({ itemId, votes }: { itemId: string; votes: number }) => {
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, votes } : item))
      );
    });
    channel.bind(PUSHER_EVENTS.PARTICIPANT_JOINED, () => setParticipantCount((prev) => prev + 1));
    channel.bind(PUSHER_EVENTS.PARTICIPANT_LEFT, () => setParticipantCount((prev) => Math.max(1, prev - 1)));

    return () => {
      channel.unbind_all();
      unsubscribeFromBoard(slug);
    };
  }, [board, setItemFromEvent, slug]);

  const handleAddItem = useCallback(
    async (content: string, x: number, y: number, columnId?: string) => {
      if (!board || !user) return;
      await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardSlug: board.slug,
          content,
          userId: user.id,
          userName: user.name,
          columnId: columnId ?? columns[0]?.id,
          positionX: x,
          positionY: y,
        }),
      });
    },
    [board, columns, user]
  );

  const handleUpdateItemPosition = useCallback(
    async (itemId: string, x: number, y: number) => {
      if (!board) return;
      await fetch('/api/items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          boardSlug: board.slug,
          positionX: x,
          positionY: y,
        }),
      });
    },
    [board]
  );

  const handleEditItem = useCallback(
    async (itemId: string, content: string) => {
      if (!board) return;
      await fetch('/api/items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          boardSlug: board.slug,
          content,
        }),
      });
    },
    [board]
  );

  const handleVote = useCallback(
    async (itemId: string, action: 'add' | 'remove') => {
      if (!board || !user) return;
      await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          boardSlug: board.slug,
          userId: user.id,
          action,
        }),
      });
    },
    [board, user]
  );

  const handleDelete = useCallback(
    async (itemId: string) => {
      if (!board) return;
      await fetch('/api/items', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          boardSlug: board.slug,
        }),
      });
    },
    [board]
  );

  const handleCopyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
  }, []);

  const handleExport = useCallback(() => {
    if (!board) return;
    const payload = {
      title: board.title,
      type: board.type,
      exportedAt: new Date().toISOString(),
      items: items.map((item) => ({
        content: item.content,
        votes: item.votes,
        author: item.user_name,
        position: { x: item.position_x, y: item.position_y },
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.title.replace(/\s+/g, '-').toLowerCase()}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [board, items]);

  const handleToggleLock = useCallback(() => {
    setBoard((prev) => (prev ? { ...prev, settings: { ...prev.settings, isLocked: !prev.settings.isLocked } } : prev));
  }, []);

  const handleUpdateSettings = useCallback((settings: Partial<BoardSettings>) => {
    setBoard((prev) => (prev ? { ...prev, settings: { ...prev.settings, ...settings } } : prev));
  }, []);

  const orderedItems = useMemo(
    () =>
      [...items].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      ),
    [items]
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-[#2A2A35] bg-[#13131A]" />
          <div className="h-[72vh] animate-pulse rounded-xl border border-[#2A2A35] bg-[#13131A]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0F] p-6">
        <div className="w-full max-w-md rounded-xl border border-[#2A2A35] bg-[#13131A] p-8 text-center">
          <h1 className="text-2xl font-semibold text-zinc-100">
            {error === 'Board not found' ? 'Board not found' : 'Unable to load board'}
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            {error === 'Board not found'
              ? "This board does not exist or the link is invalid."
              : 'Please refresh or return to the home page.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-6 rounded-xl bg-[#7C3AED] px-4 py-2 text-white transition-colors hover:bg-[#6D28D9]"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (!board || !user) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="h-screen bg-[#0A0A0F]"
    >
      <div className="flex h-full flex-col">
        <BoardToolbar
          board={board}
          participantCount={participantCount}
          onCopyLink={handleCopyLink}
          onToggleLock={handleToggleLock}
          onExport={handleExport}
          onUpdateSettings={handleUpdateSettings}
        />
        <div className="relative flex-1">
          <CanvasBoard
            items={orderedItems}
            columns={columns}
            boardSlug={board.slug}
            userId={user.id}
            userName={user.name}
            onAddItem={handleAddItem}
            onUpdateItemPosition={handleUpdateItemPosition}
            onVote={handleVote}
            onDelete={handleDelete}
            onEdit={handleEditItem}
          />
        </div>
      </div>
    </motion.div>
  );
}
