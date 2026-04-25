'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, Edit3, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Item } from '@/lib/types';

interface DraggableItemProps {
  item: Item;
  isSelected: boolean;
  userId: string;
  zoom: number;
  onSelect: () => void;
  onDrag: (x: number, y: number) => Promise<void> | void;
  onVote: (itemId: string, action: 'add' | 'remove') => void;
  onDelete: (itemId: string) => void;
  onEdit: (itemId: string, content: string) => void;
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
  onEdit,
}: DraggableItemProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(item.content);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showVotePulse, setShowVotePulse] = useState(false);
  const [position, setPosition] = useState({ x: item.position_x, y: item.position_y });
  const dragState = useRef({
    active: false,
    pointerId: -1,
    originClientX: 0,
    originClientY: 0,
    originX: item.position_x,
    originY: item.position_y,
  });

  const isOwner = item.user_id === userId;

  useEffect(() => {
    setEditContent(item.content);
  }, [item.content]);

  useEffect(() => {
    if (dragState.current.active) return;
    setPosition({ x: item.position_x, y: item.position_y });
  }, [item.position_x, item.position_y]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === item.content) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await onEdit(item.id, trimmed);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSave();
    }
    if (e.key === 'Escape') {
      setEditContent(item.content);
      setIsEditing(false);
    }
  };

  const pastelBackground = useMemo(() => {
    const palette = ['#3A2E4F', '#2C3D56', '#2E4D44', '#4A3A2F', '#3E3158', '#2E424E'];
    const source = item.column_id || item.id;
    let hash = 0;
    for (let i = 0; i < source.length; i += 1) hash = (hash * 31 + source.charCodeAt(i)) >>> 0;
    return palette[hash % palette.length];
  }, [item.column_id, item.id]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!dragState.current.active) return;
      const dx = (event.clientX - dragState.current.originClientX) / zoom;
      const dy = (event.clientY - dragState.current.originClientY) / zoom;

      setPosition({
        x: dragState.current.originX + dx,
        y: dragState.current.originY + dy,
      });
    };

    const handlePointerUp = async (event: PointerEvent) => {
      if (!dragState.current.active || event.pointerId !== dragState.current.pointerId) return;

      const previous = {
        x: dragState.current.originX,
        y: dragState.current.originY,
      };
      const next = position;

      dragState.current.active = false;
      setIsDragging(false);

      if (cardRef.current?.hasPointerCapture(event.pointerId)) {
        cardRef.current.releasePointerCapture(event.pointerId);
      }

      try {
        await onDrag(next.x, next.y);
      } catch {
        setPosition(previous);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [onDrag, position, zoom]);

  const beginDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isEditing || event.button !== 0) return;

    const target = event.target as HTMLElement;
    if (target.closest('button,textarea,input,[data-no-drag="true"]')) return;

    dragState.current = {
      active: true,
      pointerId: event.pointerId,
      originClientX: event.clientX,
      originClientY: event.clientY,
      originX: position.x,
      originY: position.y,
    };

    setIsDragging(true);
    onSelect();
    cardRef.current?.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  return (
    <motion.div
      data-draggable-item="true"
      className="absolute"
      style={{
        left: position.x,
        top: position.y,
      }}
      initial={{ scale: 0.86, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.82, opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => {
        e.stopPropagation();
        if (!isEditing) {
          onSelect();
        }
      }}
      whileTap={{ scale: isEditing ? 1 : 0.995 }}
    >
      <div
        ref={cardRef}
        onPointerDown={beginDrag}
        onDoubleClick={(event) => {
          event.stopPropagation();
          if (isOwner && !isEditing) setIsEditing(true);
        }}
        className={cn(
          'group relative w-[240px] max-w-[320px] min-h-[140px] max-h-[240px] overflow-hidden rounded-xl border transition-all duration-200',
          'text-white shadow-[0_12px_40px_rgba(0,0,0,0.25)]',
          isSelected ? 'border-[#A78BFA]' : 'border-[#2A2A35]',
          isDragging && 'scale-105 shadow-[0_22px_65px_rgba(124,58,237,0.55)]'
        )}
        style={{ backgroundColor: pastelBackground }}
      >
        <div
          className={cn('flex items-center gap-2 border-b border-white/10 px-3 py-2', isDragging ? 'cursor-grabbing' : 'cursor-grab')}
        >
          <span className="flex-1 truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65">
            {item.user_name}
          </span>
          {isOwner && !isDragging && !isEditing && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              data-no-drag="true"
              className="rounded-lg p-1 text-white/50 opacity-0 transition-all hover:bg-white/10 hover:text-red-300 group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="p-3">
          {isEditing ? (
            <div className="flex h-full flex-col gap-2" onClick={(e) => e.stopPropagation()}>
              <textarea
                ref={textareaRef}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={500}
                className="h-[96px] w-full resize-none rounded-xl border border-white/20 bg-black/25 p-2 text-sm leading-relaxed text-white outline-none transition-all placeholder:text-white/40 focus:border-[#A78BFA] focus:ring-2 focus:ring-[#7C3AED]/40"
                rows={3}
                autoFocus
                disabled={isSaving}
              />
              <div className="flex items-center justify-between text-xs text-white/55">
                <span>Ctrl+Enter to save</span>
                <span>{editContent.length}/500</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditContent(item.content);
                    setIsEditing(false);
                  }}
                  data-no-drag="true"
                  className="flex-1 rounded-xl px-3 py-1.5 text-sm text-white/80 transition-colors hover:bg-white/10"
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving || !editContent.trim()}
                  data-no-drag="true"
                  className="flex-1 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-sm text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <p
              className="line-clamp-6 whitespace-pre-wrap break-words text-sm leading-relaxed text-white/95"
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (isOwner) {
                  setIsEditing(true);
                }
              }}
            >
              {item.content}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between px-3 pb-3 pt-1">
          <div className="relative flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onVote(item.id, 'add');
                setShowVotePulse(true);
                window.setTimeout(() => setShowVotePulse(false), 450);
              }}
              data-no-drag="true"
              className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-[#F59E0B]"
            >
              <ChevronUp className="h-4 w-4" />
            </motion.button>
            <motion.span
              key={item.votes}
              initial={{ scale: 1.22 }}
              animate={{ scale: 1 }}
              className={cn(
                'min-w-[32px] px-1 text-center text-sm font-bold',
                item.votes > 0 ? 'text-[#FDE68A]' : 'text-white/70'
              )}
            >
              {item.votes}
            </motion.span>

            <AnimatePresence>
              {showVotePulse && (
                <motion.span
                  initial={{ opacity: 0, y: 0, scale: 0.9 }}
                  animate={{ opacity: 1, y: -14, scale: 1.08 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-8 top-0 text-xs font-semibold text-[#F59E0B]"
                >
                  +1
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          {isOwner && !isEditing && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              data-no-drag="true"
              className="rounded-full p-1.5 text-white/55 opacity-0 transition-all hover:bg-white/10 hover:text-white group-hover:opacity-100"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {item.votes > 0 && (
          <div className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#7C3AED] px-1.5 text-xs font-bold text-white shadow-[0_0_16px_rgba(245,158,11,0.8)]">
            {item.votes}
          </div>
        )}
      </div>
    </motion.div>
  );
}
