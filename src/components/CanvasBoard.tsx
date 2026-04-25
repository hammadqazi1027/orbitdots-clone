'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ZoomIn, ZoomOut, Maximize2, Scan } from 'lucide-react';
import { DraggableItem } from './DraggableItem';
import { AddItemModal } from './AddItemModal';
import { CANVAS_CONFIG } from '@/lib/types';
import { clamp, getViewportBounds, screenToCanvas } from '@/lib/canvas-utils';
import type { Column, Item } from '@/lib/types';

interface CanvasBoardProps {
  items: Item[];
  columns?: Column[];
  boardSlug: string;
  userId: string;
  userName: string;
  onAddItem: (content: string, x: number, y: number, columnId?: string) => void;
  onUpdateItemPosition: (itemId: string, x: number, y: number) => void;
  onVote: (itemId: string, action: 'add' | 'remove') => void;
  onDelete: (itemId: string) => void;
  onEdit: (itemId: string, content: string) => void;
}

export function CanvasBoard({
  items,
  columns,
  boardSlug: _boardSlug,
  userId,
  userName: _userName,
  onAddItem,
  onUpdateItemPosition,
  onVote,
  onDelete,
  onEdit,
}: CanvasBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(CANVAS_CONFIG.defaultZoom);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0, offsetX: 0, offsetY: 0 });
  const [showAddModal, setShowAddModal] = useState(false);
  const [addItemPosition, setAddItemPosition] = useState({ x: 0, y: 0 });
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 1, height: 1 });

  const itemBounds = useMemo(() => {
    if (!items.length) {
      return { minX: -300, minY: -240, maxX: 300, maxY: 240, width: 600, height: 480 };
    }

    const itemWidth = 240;
    const itemHeight = 140;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const item of items) {
      minX = Math.min(minX, item.position_x);
      minY = Math.min(minY, item.position_y);
      maxX = Math.max(maxX, item.position_x + itemWidth);
      maxY = Math.max(maxY, item.position_y + itemHeight);
    }

    const padding = 120;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    return {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
    };
  }, [items]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateViewport = () => {
      setViewportSize({ width: container.clientWidth, height: container.clientHeight });
    };

    updateViewport();
    const observer = new ResizeObserver(updateViewport);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const pointerX = e.clientX - rect.left;
    const pointerY = e.clientY - rect.top;

    const zoomIntent = e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > Math.abs(e.deltaX);
    if (!zoomIntent) {
      setOffset((prev) => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
      return;
    }

    const currentZoom = zoom;
    const zoomMultiplier = e.ctrlKey || e.metaKey ? 1.22 : 1.08;
    const nextZoom = clamp(
      e.deltaY > 0 ? currentZoom / zoomMultiplier : currentZoom * zoomMultiplier,
      CANVAS_CONFIG.minZoom,
      CANVAS_CONFIG.maxZoom
    );
    if (nextZoom === currentZoom) return;

    const worldX = (pointerX - offset.x) / currentZoom;
    const worldY = (pointerY - offset.y) / currentZoom;

    setZoom(nextZoom);
    setOffset({
      x: pointerX - worldX * nextZoom,
      y: pointerY - worldY * nextZoom,
    });
  }, [offset.x, offset.y, zoom]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  useEffect(() => {
    const openFromToolbar = () => {
      const center = screenToCanvas(
        viewportSize.width / 2,
        viewportSize.height / 2,
        offset,
        zoom
      );
      setAddItemPosition(center);
      setShowAddModal(true);
    };

    window.addEventListener('orbitdots:add-item', openFromToolbar as EventListener);
    return () => window.removeEventListener('orbitdots:add-item', openFromToolbar as EventListener);
  }, [offset, viewportSize.height, viewportSize.width, zoom]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const isBackgroundTarget = target === e.currentTarget || target.classList.contains('canvas-bg');
    if (isBackgroundTarget && e.button === 0) {
      setIsPanning(true);
      setPanStart({
        x: e.clientX,
        y: e.clientY,
        offsetX: offset.x,
        offsetY: offset.y,
      });
      e.preventDefault();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isPanning) {
      setOffset({
        x: panStart.offsetX + (e.clientX - panStart.x),
        y: panStart.offsetY + (e.clientY - panStart.y),
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target === e.currentTarget || target.classList.contains('canvas-bg')) {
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
    setZoom((prev) => clamp(prev * 1.12, CANVAS_CONFIG.minZoom, CANVAS_CONFIG.maxZoom));
  };

  const handleZoomOut = () => {
    setZoom((prev) => clamp(prev / 1.12, CANVAS_CONFIG.minZoom, CANVAS_CONFIG.maxZoom));
  };

  const handleZoomReset = () => {
    setZoom(CANVAS_CONFIG.defaultZoom);
    setOffset({ x: 0, y: 0 });
  };

  const handleFitToContent = () => {
    const container = containerRef.current;
    if (!container) return;

    const fitZoom = clamp(
      Math.min(container.clientWidth / itemBounds.width, container.clientHeight / itemBounds.height),
      CANVAS_CONFIG.minZoom,
      CANVAS_CONFIG.maxZoom
    );

    const centeredX = (container.clientWidth - itemBounds.width * fitZoom) / 2 - itemBounds.minX * fitZoom;
    const centeredY = (container.clientHeight - itemBounds.height * fitZoom) / 2 - itemBounds.minY * fitZoom;

    setZoom(fitZoom);
    setOffset({ x: centeredX, y: centeredY });
  };

  const viewportBounds = getViewportBounds(offset, zoom, viewportSize.width, viewportSize.height);
  const minimapScaleX = 180 / itemBounds.width;
  const minimapScaleY = 120 / itemBounds.height;

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-[#0A0A0F] ${
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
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
          backgroundImage: 'radial-gradient(circle, rgba(124,58,237,0.28) 1px, transparent 1px)',
          backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
          backgroundPosition: `${offset.x}px ${offset.y}px`,
        }}
      />

      <motion.div
        className="absolute left-0 top-0"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          willChange: 'transform',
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
              onDrag={(x, y) => onUpdateItemPosition(item.id, x, y)}
              onVote={onVote}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="absolute right-4 top-4 z-10 rounded-xl border border-[#2A2A35] bg-[#13131A]/95 p-2 shadow-[0_12px_40px_rgba(124,58,237,0.2)] backdrop-blur">
        <div className="mb-2 text-[10px] uppercase tracking-[0.1em] text-zinc-500">Mini map</div>
        <div className="relative h-[120px] w-[180px] overflow-hidden rounded-lg border border-[#2A2A35] bg-[#0F0F16]">
          {items.map((item) => {
            const x = (item.position_x - itemBounds.minX) * minimapScaleX;
            const y = (item.position_y - itemBounds.minY) * minimapScaleY;
            return (
              <span
                key={`map-${item.id}`}
                className="absolute h-1.5 w-1.5 rounded-full bg-[#A78BFA]"
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  boxShadow: '0 0 10px rgba(245,158,11,0.6)',
                }}
              />
            );
          })}
          <div
            className="absolute rounded border border-[#10B981] bg-[#10B981]/10"
            style={{
              left: `${(viewportBounds.x - itemBounds.minX) * minimapScaleX}px`,
              top: `${(viewportBounds.y - itemBounds.minY) * minimapScaleY}px`,
              width: `${Math.max(18, viewportBounds.width * minimapScaleX)}px`,
              height: `${Math.max(14, viewportBounds.height * minimapScaleY)}px`,
            }}
          />
        </div>
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-[#2A2A35] bg-[#13131A]/95 p-2 shadow-[0_12px_40px_rgba(124,58,237,0.22)] backdrop-blur">
        <button
          onClick={handleZoomOut}
          className="rounded-lg p-2 text-zinc-300 transition-all hover:bg-[#1B1B26] hover:text-white"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="min-w-[56px] text-center font-mono text-sm text-zinc-300">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className="rounded-lg p-2 text-zinc-300 transition-all hover:bg-[#1B1B26] hover:text-white"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <div className="h-6 w-px bg-[#2A2A35]" />
        <button
          onClick={handleZoomReset}
          className="rounded-lg p-2 text-zinc-300 transition-all hover:bg-[#1B1B26] hover:text-white"
          title="Reset View"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          onClick={handleFitToContent}
          className="rounded-lg p-2 text-zinc-300 transition-all hover:bg-[#1B1B26] hover:text-white"
          title="Fit to content"
        >
          <Scan className="h-4 w-4" />
        </button>
      </div>

      <button
        onClick={() => {
          const center = screenToCanvas(
            viewportSize.width / 2,
            viewportSize.height / 2,
            offset,
            zoom
          );
          setAddItemPosition(center);
          setShowAddModal(true);
        }}
        title="Add item from center"
        className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-xl border border-[#2A2A35] bg-[#7C3AED] px-4 py-2.5 text-white shadow-[0_12px_40px_rgba(124,58,237,0.4)] transition-all hover:scale-[1.02] hover:bg-[#6D28D9]"
      >
        <Plus className="h-5 w-5" />
        <span className="font-medium">Add Item</span>
      </button>

      <div className="absolute left-4 top-4 rounded-xl border border-[#2A2A35] bg-[#13131A]/90 px-3 py-1.5 text-xs text-zinc-400 backdrop-blur">
        Drag empty space to pan • Wheel to zoom • Ctrl+wheel for faster zoom
      </div>

      <AddItemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(content, columnId) => {
          onAddItem(content, addItemPosition.x, addItemPosition.y, columnId);
          setShowAddModal(false);
        }}
        position={addItemPosition}
        columns={columns?.map((column) => ({
          id: column.id,
          label: column.title,
          color: column.color,
        }))}
      />
    </div>
  );
}
