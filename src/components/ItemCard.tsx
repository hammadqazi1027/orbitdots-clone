'use client';

import { useState } from 'react';
import { MinusCircle, Plus, GripVertical } from 'lucide-react';
import { cn, getContrastColor } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import type { Item } from '@/lib/types';

interface ItemCardProps {
  item: Item;
  userId: string;
  boardSlug: string;
  onVote: (itemId: string, action: 'add' | 'remove') => void;
  onDelete: (itemId: string) => void;
  onEdit?: (itemId: string, content: string) => void;
}

export function ItemCard({ item, userId, onVote, onDelete, onEdit }: ItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(item.content);
  const isOwner = item.user_id === userId;

  const handleEditSave = () => {
    if (editContent.trim() && onEdit) {
      onEdit(item.id, editContent.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      className={cn(
        'group relative bg-white rounded-lg border border-gray-100 shadow-sm',
        'hover:shadow-md hover:border-gray-200 transition-all duration-200',
        'p-3'
      )}
    >
      <div className="flex items-start gap-2">
        <div className="mt-1 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-400 transition-colors">
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleEditSave()}
                className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-violet-500"
                autoFocus
              />
              <Button size="sm" onClick={handleEditSave}>
                Save
              </Button>
            </div>
          ) : (
            <p
              className="text-sm text-gray-700 leading-relaxed cursor-pointer"
              onDoubleClick={() => isOwner && setIsEditing(true)}
            >
              {item.content}
            </p>
          )}
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400">{item.user_name}</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onVote(item.id, 'remove')}
                className="p-1 text-gray-300 hover:text-red-500 transition-colors"
              >
                <MinusCircle className="w-4 h-4" />
              </button>
              <span
                className={cn(
                  'min-w-[24px] text-center text-sm font-semibold',
                  item.votes > 0 ? 'text-violet-600' : 'text-gray-400'
                )}
              >
                {item.votes}
              </span>
              <button
                onClick={() => onVote(item.id, 'add')}
                className="p-1 text-gray-300 hover:text-green-500 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      {isOwner && (
        <button
          onClick={() => onDelete(item.id)}
          className="absolute top-2 right-2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
