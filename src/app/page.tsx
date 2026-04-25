'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Lightbulb, MessageSquare, BarChart3, Zap, Shield, Globe, Move, ZoomIn, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/lib/auth';
import { BOARD_TYPE_CONFIG, type BoardType } from '@/lib/types';

const features = [
  {
    icon: Move,
    title: 'Free-form Canvas',
    description: 'Drag items anywhere on the board. Complete flexibility.',
  },
  {
    icon: Zap,
    title: 'Real-time Sync',
    description: 'See changes instantly across all participants.',
  },
  {
    icon: BarChart3,
    title: 'Dot Voting',
    description: 'Prioritize ideas with intuitive dot voting.',
  },
  {
    icon: ZoomIn,
    title: 'Pan & Zoom',
    description: 'Navigate large boards with smooth zoom controls.',
  },
];

const boardTypes = Object.entries(BOARD_TYPE_CONFIG).map(([key, value]) => ({
  id: key as BoardType,
  ...value,
}));

export default function HomePage() {
  const router = useRouter();
  const { user, login, isLoading } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState<BoardType>('brainstorm');
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateBoard = async () => {
    if (!title.trim()) return;

    setIsCreating(true);

    const userName = name.trim() || `Guest-${Math.random().toString(36).slice(2, 6)}`;

    if (!user) {
      login(userName);
    }

    try {
      const response = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          type: selectedType,
          userName,
        }),
      });

      if (!response.ok) throw new Error('Failed to create board');

      const board = await response.json();
      router.push(`/board/${board.slug}`);
    } catch (error) {
      console.error('Error creating board:', error);
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-indigo-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <nav className="relative border-b border-gray-100/50 bg-white/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div 
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/25">
                <span className="text-white font-bold text-sm">O</span>
              </div>
              <span className="text-xl font-bold text-gray-900">OrbitDots</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Button onClick={() => setShowModal(true)} className="shadow-lg shadow-violet-500/25">
                Create Board
              </Button>
            </motion.div>
          </div>
        </div>
      </nav>

      <main className="relative">
        <section className="py-20 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-100 text-violet-700 rounded-full text-sm font-medium mb-6">
                  <Zap className="w-4 h-4" />
                  Free-form collaborative boards
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-tight">
                  Read the room.
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
                    Make priorities visible.
                  </span>
                </h1>
                <p className="mt-6 text-lg text-gray-600 max-w-xl">
                  A live canvas for brainstorms, retros, Q&As, and prioritization sessions. 
                  Drag items anywhere, vote in real-time, and see what your team thinks.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <Button size="lg" onClick={() => setShowModal(true)} className="shadow-lg shadow-violet-500/25">
                    Start Free
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Shield className="w-4 h-4" />
                    No login required
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative hidden lg:block"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 rounded-3xl blur-3xl" />
                <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 space-y-3">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                    <span className="ml-2 text-xs text-gray-400">My Board</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { x: 0, y: 0, color: '#3B82F6', text: 'Improve onboarding flow' },
                      { x: 1, y: 0, color: '#10B981', text: 'Add dark mode' },
                      { x: 0, y: 1, color: '#8B5CF6', text: 'Fix mobile layout' },
                      { x: 1, y: 1, color: '#F59E0B', text: 'Update docs' },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="p-3 bg-gray-50 rounded-lg border border-gray-100"
                      >
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 rounded-full mt-1.5" style={{ backgroundColor: item.color }} />
                          <span className="text-sm text-gray-700">{item.text}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 justify-end">
                          <span className="text-xs text-violet-600 font-medium">{i + 1}</span>
                          <div className="flex -space-x-1">
                            {[1, 2].map((j) => (
                              <div key={j} className="w-4 h-4 rounded-full bg-gray-200 border border-white" />
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white/50 border-y border-gray-100/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group p-6 bg-white rounded-2xl border border-gray-100 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-500/5 transition-all duration-300"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Choose Your Board Type</h2>
              <p className="mt-4 text-gray-600">Pick the right template for your session</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {boardTypes.map((type, i) => (
                <motion.div
                  key={type.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card
                    className={`p-6 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                      selectedType === type.id
                        ? 'ring-2 ring-violet-500 border-violet-200 shadow-lg shadow-violet-500/10'
                        : 'hover:border-gray-200'
                    }`}
                    onClick={() => {
                      setSelectedType(type.id);
                      setShowModal(true);
                    }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                        {type.id}
                      </span>
                      {selectedType === type.id && (
                        <div className="w-5 h-5 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{type.label}</h3>
                    <p className="mt-2 text-sm text-gray-600">{type.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {type.defaultColumns.slice(0, 3).map((col) => (
                        <span
                          key={col.title}
                          className="px-2 py-1 text-xs rounded-full text-white font-medium"
                          style={{ backgroundColor: col.color }}
                        >
                          {col.title}
                        </span>
                      ))}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-gradient-to-r from-violet-600 to-indigo-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to collaborate?</h2>
            <p className="text-violet-100 mb-8">
              Create a board in seconds and start working with your team in real-time.
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => setShowModal(true)}
              className="bg-white text-violet-600 hover:bg-gray-100"
            >
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-xs">O</span>
              </div>
              <span className="text-sm text-gray-500">OrbitDots Clone</span>
            </div>
            <div className="text-sm text-gray-400">
              Built for Hackathon
            </div>
          </div>
        </div>
      </footer>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Board">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Board Type</label>
            <div className="grid grid-cols-2 gap-2">
              {boardTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`p-3 text-left rounded-lg border transition-all ${
                    selectedType === type.id
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-sm font-medium text-gray-900">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Input
            id="title"
            label="Board Title"
            placeholder="e.g., Q3 Retrospective"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Input
            id="name"
            label="Your Name"
            placeholder="How should we call you?"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Button
            className="w-full"
            size="lg"
            onClick={handleCreateBoard}
            isLoading={isCreating}
            disabled={!title.trim()}
          >
            Create Board
          </Button>
        </div>
      </Modal>
    </div>
  );
}
