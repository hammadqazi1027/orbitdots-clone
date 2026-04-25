'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { DraggableItem } from './DraggableItem';
import { AddItemModal } from './AddItemModal';
import { CANVAS_CONFIG } from '@/lib/types';
import { clamp, screenToCanvas } from '@/lib/canvas-utils';
import type { Item } from '@/lib/types';

interface CanvasBoardProps {
  items: Item[];
  boardSlug: string;
  userId: string;
  userName: string;
  onAddItem: (content: string, x: number, y: number) => void;
  onUpdateItemPosition: (itemId: string, x: number, y: number) => void;
  onVote: (itemId: string, action: 'add' | 'remove') => void;
  onDelete: (itemId: string) => void;
}

export function CanvasBoard({
  items,
  boardSlug,
  userId,
  userName,
  onAddItem,
  onUpdateItemPosition,
  onVote,
  onDelete,
}: CanvasBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(CANVAS_CONFIG.defaultZoom);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [showAddModal, setShowAddModal] = useState(false);
  const [addItemPosition, setAddItemPosition] = useState({ x: 0, y: 0 });
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const handleWheel = useCallback((e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      setZoom((prev) => clamp(prev * delta, CANVAS_CONFIG.minZoom, CANVAS_CONFIG.maxZoom));
    } else {
      setOffset((prev) => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
      e.preventDefault();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('canvas-bg')) {
      setSelectedItem(null);
      if (e.detail === 2) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const canvasPos = screenToCanvas(
            e.clientX - rect.left,
            e.clientY - rect.top,
            offset,
            zoom
          );
          setAddItemPosition({ x: canvasPos.x, y: canvasPos.y });
          setShowAddModal(true);
        }
      }
    }
  };

  const handleZoomIn = () => {
    setZoom((prev) => clamp(prev * 1.2, CANVAS_CONFIG.minZoom, CANVAS_CONFIG.maxZoom));
  };

  const handleZoomOut = () => {
    setZoom((prev) => clamp(prev / 1.2, CANVAS_CONFIG.minZoom, CANVAS_CONFIG.maxZoom));
  };

  const handleZoomReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleItemDrag = (itemId: string, x: number, y: number) => {
    onUpdateItemPosition(itemId, x, y);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-violet-100 ${
        isPanning ? 'cursor-grabbing' : 'cursor-default'
      }`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleCanvasClick}
    >
      <div
        className="canvas-bg absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle, #e2e8f0 1px, transparent 1px)
          `,
          backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          backgroundPosition: `${offset.x}px ${offset.y}px`,
        }}
      />

      <motion.div
        className="absolute"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        <AnimatePresence>
          {items.map((item) => (
            <DraggableItem
              key={item.id}
              item={item}
              isSelected={selectedItem === item.id}
              userId={userId}
              zoom={zoom}
              onSelect={() => setSelectedItem(item.id)}
              onDrag={(x, y) => handleItemDrag(item.id, x, y)}
              onVote={onVote}
              onDelete={onDelete}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-2">
        <button
          onClick={handleZoomOut}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4 text-gray-600" />
        </button>
        <span className="text-sm font-medium text-gray-600 min-w-[50px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4 text-gray-600" />
        </button>
        <div className="w-px h-6 bg-gray-200" />
        <button
          onClick={handleZoomReset}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="Reset View"
        >
          <Maximize2 className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <button
        onClick={() => {
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) {
            setAddItemPosition({ x: 200, y: 200 });
            setShowAddModal(true);
          }
        }}
        className="absolute bottom-4 right-4 flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105"
      >
        <Plus className="w-5 h-5" />
        <span className="font-medium">Add Item</span>
      </button>

      <div className="absolute top-4 left-4 text-xs text-gray-400 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg">
        Double-click to add item • Alt+Drag to pan • Scroll to zoom
      </div>

      <AddItemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(content) => {
          onAddItem(content, addItemPosition.x, addItemPosition.y);
          setShowAddModal(false);
        }}
        position={addItemPosition}
      />
    </div>
  );
}
