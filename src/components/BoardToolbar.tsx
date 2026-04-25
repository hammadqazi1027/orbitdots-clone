'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  Users,
  Settings,
  Lock,
  Unlock,
  Download,
  Share2,
  MoreVertical,
  Link2,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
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
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const handleCopy = () => {
    onCopyLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-full mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">O</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-gray-900 leading-tight">{board.title}</h1>
              </div>
            </div>
            <span className="hidden sm:inline-flex px-2.5 py-1 text-xs font-medium text-violet-700 bg-violet-100 rounded-full border border-violet-200">
              {board.type}
            </span>
            <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              <Users className="w-3.5 h-3.5" />
              <span>{participantCount} online</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={board.settings.isLocked ? 'primary' : 'secondary'}
              size="sm"
              onClick={onToggleLock}
              className="gap-1.5"
            >
              {board.settings.isLocked ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Locked</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </>
              )}
            </Button>

            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowShare(!showShare)}
                className="gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </Button>

              <AnimatePresence>
                {showShare && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 p-3 z-50"
                  >
                    <p className="text-xs text-gray-500 mb-2">Share this link with your team</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={typeof window !== 'undefined' ? window.location.href : ''}
                        className="flex-1 text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2"
                      />
                      <button
                        onClick={handleCopy}
                        className="p-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
                className="gap-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
              </Button>

              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 p-4 z-50"
                  >
                    <h3 className="font-semibold text-gray-900 mb-3">Board Settings</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Vote Limit</span>
                        <input
                          type="number"
                          value={board.settings.voteLimit}
                          onChange={(e) =>
                            onUpdateSettings({ voteLimit: parseInt(e.target.value) || 5 })
                          }
                          className="w-16 text-center text-sm border border-gray-200 rounded-lg px-2 py-1"
                          min={1}
                          max={20}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Anonymous Mode</span>
                        <button
                          onClick={() => onUpdateSettings({ isAnonymous: !board.settings.isAnonymous })}
                          className={`w-10 h-5 rounded-full transition-colors ${
                            board.settings.isAnonymous ? 'bg-violet-600' : 'bg-gray-200'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                              board.settings.isAnonymous ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <Button variant="secondary" size="sm" className="w-full" onClick={onExport}>
                        <Download className="w-4 h-4 mr-1.5" />
                        Export Board
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
