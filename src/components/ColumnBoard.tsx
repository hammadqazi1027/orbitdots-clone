'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn, getContrastColor } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { ItemCard } from './ItemCard';
import type { Column, Item } from '@/lib/types';

interface ColumnBoardProps {
  column: Column & { items: Item[] };
  userId: string;
  userName: string;
  boardSlug: string;
  onAddItem: (columnId: string, content: string) => void;
  onVote: (itemId: string, action: 'add' | 'remove') => void;
  onDelete: (itemId: string) => void;
}

export function ColumnBoard({
  column,
  userId,
  userName,
  boardSlug,
  onAddItem,
  onVote,
  onDelete,
}: ColumnBoardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newItemContent, setNewItemContent] = useState('');

  const handleAddItem = () => {
    if (newItemContent.trim()) {
      onAddItem(column.id, newItemContent.trim());
      setNewItemContent('');
      setIsAdding(false);
    }
  };

  const sortedItems = [...column.items].sort((a, b) => b.votes - a.votes);

  return (
    <div className="flex-shrink-0 w-72 md:w-80 flex flex-col bg-gray-50 rounded-xl border border-gray-200">
      <div
        className="px-4 py-3 rounded-t-xl"
        style={{ backgroundColor: column.color }}
      >
        <div className="flex items-center justify-between">
          <h3
            className="font-semibold text-sm"
            style={{ color: getContrastColor(column.color) }}
          >
            {column.title}
          </h3>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: `${getContrastColor(column.color)}20`,
              color: getContrastColor(column.color),
            }}
          >
            {column.items.length}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[200px] max-h-[calc(100vh-280px)]">
        {sortedItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            userId={userId}
            boardSlug={boardSlug}
            onVote={onVote}
            onDelete={onDelete}
          />
        ))}

        {isAdding && (
          <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
            <textarea
              value={newItemContent}
              onChange={(e) => setNewItemContent(e.target.value)}
              placeholder="Type your idea..."
              className="w-full text-sm border-0 focus:outline-none resize-none"
              rows={3}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAddItem();
                }
              }}
            />
            <div className="flex justify-end gap-2 mt-2">
              <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleAddItem} disabled={!newItemContent.trim()}>
                Add
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-200">
        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-center"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Item
        </Button>
      </div>
    </div>
  );
}
