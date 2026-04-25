'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { BOARD_TYPE_CONFIG, type BoardType } from '@/lib/types';

type BoardTypeCard = {
  id: BoardType;
  label: string;
  description: string;
  emoji: string;
};

const boardCards: BoardTypeCard[] = [
  {
    id: 'brainstorm',
    label: 'Brainstorm',
    description: 'Fast idea dumps with instant visibility.',
    emoji: '🧠',
  },
  {
    id: 'retro',
    label: 'Retro',
    description: 'Reflect together on what to keep or improve.',
    emoji: '🔄',
  },
  {
    id: 'qna',
    label: 'Q&A',
    description: 'Collect and upvote the questions that matter.',
    emoji: '💬',
  },
  {
    id: 'prioritization',
    label: 'Prioritization',
    description: 'Rank opportunities with collaborative voting.',
    emoji: '📊',
  },
];

const easeTransition = [0.22, 1, 0.36, 1] as const;

export default function HomePage() {
  const router = useRouter();
  const { user, login } = useAuth();
  const [selectedType, setSelectedType] = useState<BoardType>('brainstorm');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  const selectedCard = useMemo(
    () => boardCards.find((card) => card.id === selectedType) ?? boardCards[0],
    [selectedType]
  );

  const openCreateModal = (type: BoardType) => {
    setSelectedType(type);
    setError('');
    const defaultTitle = `${BOARD_TYPE_CONFIG[type].label} Session`;
    setTitle((previous) => (previous.trim() ? previous : defaultTitle));
    setIsModalOpen(true);
  };

  const handleCreateBoard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || isCreating) return;

    setIsCreating(true);
    setError('');

    const userName = user?.name ?? `Guest-${Math.random().toString(36).slice(2, 6)}`;

    if (!user) {
      login(userName);
    }

    try {
      const response = await fetch('/api/boards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: cleanTitle,
          type: selectedType,
          userName,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create board');
      }

      const board = await response.json();
      setIsModalOpen(false);
      router.push(`/board/${board.slug}`);
    } catch (createError) {
      console.error('Error creating board:', createError);
      setError('Could not create board. Please try again.');
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 pb-10 pt-14 sm:px-10">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeTransition }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-xl border border-[#2A2A35] bg-[#13131A] px-3 py-1.5 text-sm text-zinc-300">
            <Sparkles className="h-4 w-4 text-[#7C3AED]" />
            OrbitDots
          </div>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            <span className="text-zinc-100">Brainstorm together.</span>{' '}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#7C3AED] to-[#10B981] bg-clip-text text-transparent">
              In real time.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-zinc-400 sm:text-lg">
            No accounts. No friction. Just ideas on a canvas.
          </p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: easeTransition }}
          className="mt-12 grid gap-4 sm:grid-cols-2"
        >
          {boardCards.map((card, index) => (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + index * 0.06, duration: 0.5, ease: easeTransition }}
              whileHover={{
                y: -5,
                scale: 1.01,
                boxShadow: '0 18px 48px rgba(124,58,237,0.26)',
                borderColor: 'rgba(124,58,237,0.9)',
              }}
              whileTap={{ scale: 0.99 }}
              className="group rounded-xl border border-[#2A2A35] bg-[#13131A] p-6 text-left shadow-[0_0_0_rgba(124,58,237,0)] transition-colors duration-300"
              onClick={() => openCreateModal(card.id)}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-zinc-500">{card.id}</p>
                  <h2 className="mt-1 text-xl font-semibold text-zinc-100">{card.label}</h2>
                </div>
                <span className="text-2xl">{card.emoji}</span>
              </div>
              <p className="mt-3 text-sm text-zinc-400">{card.description}</p>
              <p className="mt-5 text-sm text-[#A78BFA] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                Create board →
              </p>
            </motion.button>
          ))}
        </motion.section>

        <footer className="mt-auto pt-12 text-center text-sm text-zinc-500">
          Built for fast collaboration with zero setup.
        </footer>
      </main>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: easeTransition }}
            className="fixed inset-0 z-40 flex items-center justify-center px-4"
          >
            <motion.button
              type="button"
              aria-label="Close create board modal"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => {
                if (!isCreating) setIsModalOpen(false);
              }}
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.28, ease: easeTransition }}
              onSubmit={handleCreateBoard}
              className="relative z-10 w-full max-w-lg rounded-xl border border-[#2A2A35] bg-[#13131A] p-6 shadow-[0_24px_80px_rgba(124,58,237,0.22)]"
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-zinc-500">Create board</p>
                  <h3 className="mt-1 text-2xl font-semibold text-zinc-100">
                    {selectedCard.label} {selectedCard.emoji}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isCreating}
                  className="rounded-xl border border-[#2A2A35] p-2 text-zinc-400 transition-colors hover:border-[#7C3AED] hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label htmlFor="board-title" className="text-sm font-medium text-zinc-300">
                  Board title
                </label>
                <input
                  id="board-title"
                  autoFocus
                  maxLength={100}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={`e.g. ${selectedCard.label} Sprint`}
                  className="w-full rounded-xl border border-[#2A2A35] bg-[#0A0A0F] px-4 py-2.5 text-zinc-100 outline-none transition-all duration-200 placeholder:text-zinc-500 focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/30"
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-zinc-500">You can edit this title before creating.</p>
                  <p className="font-mono text-xs text-zinc-500">{title.length}/100</p>
                </div>
              </div>

              {error ? (
                <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </p>
              ) : null}

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                disabled={!title.trim() || isCreating}
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-[#7C3AED] px-4 py-2.5 font-medium text-white shadow-[0_12px_40px_rgba(124,58,237,0.35)] transition-all duration-200 hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? 'Creating board...' : 'Create board'}
              </motion.button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
