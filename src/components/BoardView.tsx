'use client';

import { useState, useEffect } from 'react';
import { CanvasBoard } from './CanvasBoard';
import { BoardToolbar } from './BoardToolbar';
import { subscribeToBoard, unsubscribeFromBoard, PUSHER_EVENTS } from '@/lib/pusher-client';
import type { Board, Column, Item, BoardSettings } from '@/lib/types';

interface BoardViewProps {
  initialBoard: Board & {
    columns: (Column & { items: Item[] })[];
  };
  userId: string;
  userName: string;
}

export function BoardView({ initialBoard, userId, userName }: BoardViewProps) {
  const [board, setBoard] = useState(initialBoard);
  const [participantCount, setParticipantCount] = useState(1);

  const allItems = board.columns.flatMap((col) => col.items);

  useEffect(() => {
    const channel = subscribeToBoard(board.slug);

    channel.bind(PUSHER_EVENTS.ITEM_CREATED, (item: Item) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === item.column_id ? { ...col, items: [...col.items, item] } : col
        ),
      }));
    });

    channel.bind(PUSHER_EVENTS.ITEM_UPDATED, (updatedItem: Item) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) => ({
          ...col,
          items: col.items.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
        })),
      }));
    });

    channel.bind(PUSHER_EVENTS.ITEM_DELETED, ({ itemId }: { itemId: string }) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) => ({
          ...col,
          items: col.items.filter((item) => item.id !== itemId),
        })),
      }));
    });

    channel.bind(PUSHER_EVENTS.VOTE_UPDATED, ({ itemId, votes }: { itemId: string; votes: number }) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) => ({
          ...col,
          items: col.items.map((item) => (item.id === itemId ? { ...item, votes } : item)),
        })),
      }));
    });

    channel.bind(PUSHER_EVENTS.PARTICIPANT_JOINED, () => {
      setParticipantCount((prev) => prev + 1);
    });

    channel.bind(PUSHER_EVENTS.PARTICIPANT_LEFT, () => {
      setParticipantCount((prev) => Math.max(1, prev - 1));
    });

    return () => {
      channel.unbind_all();
      unsubscribeFromBoard(board.slug);
    };
  }, [board.slug]);

  const handleAddItem = async (content: string, x: number, y: number) => {
    await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boardSlug: board.slug,
        content,
        userId,
        userName,
        positionX: x,
        positionY: y,
      }),
    });
  };

  const handleUpdateItemPosition = async (itemId: string, x: number, y: number) => {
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
  };

  const handleEditItem = async (itemId: string, content: string) => {
    await fetch('/api/items', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemId,
        boardSlug: board.slug,
        content,
      }),
    });
  };

  const handleVote = async (itemId: string, action: 'add' | 'remove') => {
    await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemId,
        boardSlug: board.slug,
        userId,
        action,
      }),
    });
  };

  const handleDelete = async (itemId: string) => {
    await fetch('/api/items', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemId,
        boardSlug: board.slug,
      }),
    });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
  };

  const handleToggleLock = () => {
    setBoard((prev) => ({
      ...prev,
      settings: { ...prev.settings, isLocked: !prev.settings.isLocked },
    }));
  };

  const handleExport = () => {
    const data = {
      title: board.title,
      type: board.type,
      exportedAt: new Date().toISOString(),
      items: allItems.map((item) => ({
        content: item.content,
        votes: item.votes,
        author: item.user_name,
        position: { x: item.position_x, y: item.position_y },
      })),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.title.replace(/\s+/g, '-').toLowerCase()}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateSettings = (settings: Partial<BoardSettings>) => {
    setBoard((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }));
  };

  return (
    <div className="h-screen flex flex-col">
      <BoardToolbar
        board={board}
        participantCount={participantCount}
        onCopyLink={handleCopyLink}
        onToggleLock={handleToggleLock}
        onExport={handleExport}
        onUpdateSettings={handleUpdateSettings}
      />
      <div className="flex-1 relative">
        <CanvasBoard
          items={allItems}
          boardSlug={board.slug}
          userId={userId}
          userName={userName}
          onAddItem={handleAddItem}
          onUpdateItemPosition={handleUpdateItemPosition}
          onVote={handleVote}
          onDelete={handleDelete}
          onEdit={handleEditItem}
        />
      </div>
    </div>
  );
}
