'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers3, X } from 'lucide-react';

interface ColumnOption {
  id: string;
  label: string;
  color: string;
}

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (content: string, columnId?: string) => void;
  position: { x: number; y: number };
  columns?: ColumnOption[];
}

const fallbackColumnOptions: ColumnOption[] = [
  { id: 'ideas', label: 'Ideas', color: '#7C3AED' },
  { id: 'insights', label: 'Insights', color: '#10B981' },
  { id: 'questions', label: 'Questions', color: '#3B82F6' },
  { id: 'actions', label: 'Actions', color: '#F59E0B' },
];

export function AddItemModal({ isOpen, onClose, onAdd, position, columns }: AddItemModalProps) {
  const columnOptions = columns?.length ? columns : fallbackColumnOptions;
  const [content, setContent] = useState('');
  const [selectedColumn, setSelectedColumn] = useState(columnOptions[0]?.id ?? '');
  const maxChars = 500;

  useEffect(() => {
    if (!isOpen) {
      setContent('');
      setSelectedColumn(columnOptions[0]?.id ?? '');
    }
  }, [isOpen, columnOptions]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = () => {
    const trimmed = content.trim();
    if (trimmed) {
      onAdd(trimmed, selectedColumn);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed z-50 w-[420px] max-w-[92vw] overflow-hidden rounded-xl border border-[#2A2A35] bg-[#13131A] shadow-[0_28px_80px_rgba(124,58,237,0.28)]"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="flex items-center justify-between border-b border-[#2A2A35] p-4">
              <div className="flex items-center gap-2">
                <Layers3 className="h-4 w-4 text-[#7C3AED]" />
                <h3 className="font-semibold text-zinc-100">Add new item</h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-[#1A1A24] hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                maxLength={maxChars}
                className="h-32 w-full resize-none rounded-xl border border-[#2A2A35] bg-[#0A0A0F] p-3 text-sm text-zinc-100 outline-none transition-all placeholder:text-zinc-500 focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/35"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSubmit();
                  }
                }}
              />

              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-zinc-500">Press Ctrl+Enter to add</span>
                <span className="font-mono text-zinc-500">
                  {content.length}/{maxChars}
                </span>
              </div>

              <div className="mt-4">
                <p className="mb-2 text-xs uppercase tracking-[0.1em] text-zinc-500">Column</p>
                <div className="flex flex-wrap gap-2">
                  {columnOptions.map((column) => (
                    <button
                      key={column.id}
                      type="button"
                      onClick={() => setSelectedColumn(column.id)}
                      className="rounded-xl border px-3 py-1.5 text-xs font-medium text-zinc-100 transition-all"
                      style={{
                        borderColor: selectedColumn === column.id ? column.color : '#2A2A35',
                        backgroundColor: selectedColumn === column.id ? `${column.color}33` : '#0A0A0F',
                        boxShadow: selectedColumn === column.id ? `0 0 18px ${column.color}44` : 'none',
                      }}
                    >
                      <span
                        className="mr-2 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: column.color }}
                      />
                      {column.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 border-t border-[#2A2A35] bg-[#101018] p-4">
              <button
                type="button"
                className="flex-1 rounded-xl border border-[#2A2A35] px-4 py-2 text-sm font-medium text-zinc-300 transition-all hover:bg-[#1A1A24] hover:text-zinc-100"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-medium text-white shadow-[0_10px_30px_rgba(124,58,237,0.35)] transition-all hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleSubmit}
                disabled={!content.trim()}
              >
                Add to board
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
