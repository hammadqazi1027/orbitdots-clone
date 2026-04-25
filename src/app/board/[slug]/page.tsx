'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BoardView } from '@/components/BoardView';
import { useAuth } from '@/lib/auth';
import type { Board, Column, Item } from '@/lib/types';

export default function BoardPage() {
  const params = useParams();
  const router = useRouter();
  const { user, login, isLoading: authLoading } = useAuth();
  const [board, setBoard] = useState<(Board & { columns: (Column & { items: Item[] })[] }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        const response = await fetch(`/api/boards?slug=${params.slug}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError('Board not found');
          } else {
            setError('Failed to load board');
          }
          return;
        }

        const data = await response.json();
        setBoard(data);
      } catch (err) {
        console.error('Error fetching board:', err);
        setError('Failed to load board');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchBoard();
    }
  }, [params.slug]);

  useEffect(() => {
    if (!authLoading && !user && params.slug) {
      const guestName = `Guest-${Math.random().toString(36).slice(2, 6)}`;
      login(guestName);
    }
  }, [authLoading, user, login, params.slug]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-violet-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading board...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-violet-50">
        <div className="text-center max-w-md mx-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{error}</h1>
          <p className="text-gray-600 mb-6">
            {error === 'Board not found'
              ? "The board you're looking for doesn't exist or has expired."
              : 'Something went wrong while loading the board.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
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

  return <BoardView initialBoard={board} userId={user.id} userName={user.name} />;
}
