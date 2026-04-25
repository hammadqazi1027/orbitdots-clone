'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { MinusCircle, Plus, GripVertical, Trash2, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Item } from '@/lib/types';

interface DraggableItemProps {
  item: Item;
  isSelected: boolean;
  userId: string;
  zoom: number;
  onSelect: () => void;
  onDrag: (x: number, y: number) => void;
  onVote: (itemId: string, action: 'add' | 'remove') => void;
  onDelete: (itemId: string) => void;
}

export function DraggableItem({
  item,
  isSelected,
  userId,
  zoom,
  onSelect,
  onDrag,
  onVote,
  onDelete,
}: DraggableItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(item.content);
  const [isDragging, setIsDragging] = useState(false);
  const dragControls = useDragControls();
  const constraintsRef = useRef(null);
  const isOwner = item.user_id === userId;

  useEffect(() => {
    setEditContent(item.content);
  }, [item.content]);

  const handleDragEnd = (event: unknown, info: { point: { x: number; y: number } }) => {
    setIsDragging(false);
    onDrag(item.position_x + info.point.x / zoom, item.position_y + info.point.y / zoom);
  };

  return (
    <motion.div
      ref={constraintsRef}
      className="absolute"
      style={{
        left: item.position_x,
        top: item.position_y,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      drag
      dragControls={dragControls}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <div
        className={cn(
          'group w-60 bg-white rounded-xl shadow-md border-2 transition-all duration-200',
          isSelected ? 'border-violet-400 shadow-lg shadow-violet-100' : 'border-transparent hover:border-gray-200',
          isDragging && 'shadow-2xl scale-105'
        )}
      >
        <div
          className={cn(
            'flex items-center gap-2 px-1 py-1.5 border-b border-gray-100',
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          )}
          onPointerDown={(e) => {
            e.preventDefault();
            dragControls.start(e);
          }}
        >
          <GripVertical className="w-4 h-4 text-gray-300 flex-shrink-0" />
          <span className="text-xs text-gray-400 truncate flex-1">{item.user_name}</span>
          {isOwner && !isDragging && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="p-3">
          {isEditing ? (
            <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                rows={3}
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 text-sm px-3 py-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 text-sm px-3 py-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p
              className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words"
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (isOwner) setIsEditing(true);
              }}
            >
              {item.content}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between px-3 pb-3 pt-1">
          <div className="flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onVote(item.id, 'remove');
              }}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
            >
              <MinusCircle className="w-4 h-4" />
            </motion.button>
            <motion.span
              key={item.votes}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              className={cn(
                'min-w-[32px] text-center text-sm font-bold px-1',
                item.votes > 0 ? 'text-violet-600' : 'text-gray-400'
              )}
            >
              {item.votes}
            </motion.span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onVote(item.id, 'add');
              }}
              className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-full transition-colors"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          </div>
          {isOwner && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              className="p-1.5 text-gray-300 hover:text-violet-500 hover:bg-violet-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {item.votes > 0 && (
          <div className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 bg-violet-500 text-white text-xs font-bold rounded-full px-1.5 shadow-md">
            {item.votes}
          </div>
        )}
      </div>
    </motion.div>
  );
}
