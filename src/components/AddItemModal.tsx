'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (content: string) => void;
  position: { x: number; y: number };
}

export function AddItemModal({ isOpen, onClose, onAdd, position }: AddItemModalProps) {
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setContent('');
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (content.trim()) {
      onAdd(content.trim());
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
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed z-50 bg-white rounded-2xl shadow-2xl w-80 overflow-hidden"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-violet-500" />
                <h3 className="font-semibold text-gray-900">Add New Item</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="p-4">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full h-32 text-sm border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSubmit();
                  }
                }}
              />
              <div className="text-xs text-gray-400 mt-2 text-right">
                Press Ctrl+Enter to add
              </div>
            </div>

            <div className="flex gap-3 p-4 bg-gray-50 border-t border-gray-100">
              <Button variant="ghost" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmit}
                disabled={!content.trim()}
              >
                Add Item
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
