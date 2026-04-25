'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Download, Plus, Settings, Share2, Users } from 'lucide-react';
import type { Board, BoardSettings } from '@/lib/types';

interface BoardToolbarProps {
  board: Board;
  participantCount: number;
  onCopyLink: () => void;
  onToggleLock: () => void;
  onExport: () => void;
  onUpdateSettings: (settings: Partial<BoardSettings>) => void;
}

export function BoardToolbar({
  board,
  participantCount,
  onCopyLink,
  onToggleLock,
  onExport,
  onUpdateSettings,
}: BoardToolbarProps) {
  const [title, setTitle] = useState(board.title);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const boardTypeLabel = useMemo(() => board.type.toUpperCase(), [board.type]);

  useEffect(() => {
    setTitle(board.title);
  }, [board.title]);

  const handleShare = () => {
    onCopyLink();
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), 1400);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#2A2A35] bg-[#13131A]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1800px] items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <motion.div whileHover={{ scale: 1.03 }} className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED] shadow-[0_10px_28px_rgba(124,58,237,0.4)]">
            <span className="text-sm font-bold text-white">O</span>
          </motion.div>

          <div className="min-w-0">
            {isEditingTitle ? (
              <input
                autoFocus
                value={title}
                maxLength={100}
                onBlur={() => setIsEditingTitle(false)}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') setIsEditingTitle(false);
                  if (event.key === 'Escape') {
                    setTitle(board.title);
                    setIsEditingTitle(false);
                  }
                }}
                className="w-[280px] max-w-[46vw] rounded-xl border border-[#2A2A35] bg-[#0A0A0F] px-3 py-1.5 text-sm font-semibold text-zinc-100 outline-none transition-all focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/35"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingTitle(true)}
                className="truncate rounded-xl px-1 py-0.5 text-left text-sm font-semibold text-zinc-100 transition-colors hover:text-white"
              >
                {title}
              </button>
            )}
            <div className="mt-0.5 flex items-center gap-2">
              <span className="rounded-full border border-[#2A2A35] bg-[#0A0A0F] px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-[#A78BFA]">
                {boardTypeLabel}
              </span>
              <div className="flex items-center gap-1 text-xs text-zinc-400">
                <Users className="h-3.5 w-3.5" />
                <span>{participantCount}</span>
                <span>live</span>
                <span className="ml-1 flex gap-0.5">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                      animate={{ opacity: [0.25, 1, 0.25] }}
                      transition={{ repeat: Infinity, duration: 1.2, delay: dot * 0.16, ease: 'easeInOut' }}
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.dispatchEvent(new CustomEvent('orbitdots:add-item'))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-medium text-white shadow-[0_12px_36px_rgba(124,58,237,0.36)] transition-all hover:bg-[#6D28D9]"
          >
            <Plus className="h-4 w-4" />
            Add item
          </motion.button>

          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2A35] bg-[#0A0A0F] px-3 py-2 text-sm text-zinc-200 transition-all hover:border-[#7C3AED]/80 hover:text-white"
            >
              <Share2 className="h-4 w-4" />
              Share
            </motion.button>
            <AnimatePresence>
              {isCopied && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-[calc(100%+8px)] rounded-xl border border-[#2A2A35] bg-[#13131A] px-3 py-2 text-xs text-zinc-200 shadow-[0_18px_40px_rgba(124,58,237,0.2)]"
                >
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    Link copied
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2A35] bg-[#0A0A0F] px-3 py-2 text-sm text-zinc-200 transition-all hover:border-[#7C3AED]/80 hover:text-white"
          >
            <Download className="h-4 w-4" />
            Export
          </motion.button>

          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowSettings((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2A2A35] bg-[#0A0A0F] text-zinc-200 transition-all hover:border-[#7C3AED]/80 hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </motion.button>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-[calc(100%+10px)] w-72 rounded-xl border border-[#2A2A35] bg-[#13131A] p-3 shadow-[0_20px_60px_rgba(124,58,237,0.22)]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-300">Vote limit</span>
                      <input
                        type="number"
                        value={board.settings.voteLimit}
                        onChange={(e) => onUpdateSettings({ voteLimit: parseInt(e.target.value, 10) || 5 })}
                        min={1}
                        max={20}
                        className="w-14 rounded-lg border border-[#2A2A35] bg-[#0A0A0F] px-2 py-1 text-center text-zinc-100 outline-none focus:border-[#7C3AED]"
                      />
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-300">Anonymous mode</span>
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ isAnonymous: !board.settings.isAnonymous })}
                        className={`h-6 w-11 rounded-full p-0.5 transition-colors ${board.settings.isAnonymous ? 'bg-[#7C3AED]' : 'bg-[#2A2A35]'}`}
                      >
                        <span
                          className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                            board.settings.isAnonymous ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-300">Board lock</span>
                      <button
                        type="button"
                        onClick={onToggleLock}
                        className={`rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
                          board.settings.isLocked
                            ? 'border-[#7C3AED] bg-[#7C3AED]/20 text-[#C4B5FD]'
                            : 'border-[#2A2A35] bg-[#0A0A0F] text-zinc-300'
                        }`}
                      >
                        {board.settings.isLocked ? 'Locked' : 'Unlocked'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
  </header>
  );
}
