export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

export function screenToCanvas(
  screenX: number,
  screenY: number,
  offset: { x: number; y: number },
  zoom: number
): { x: number; y: number } {
  return {
    x: (screenX - offset.x) / zoom,
    y: (screenY - offset.y) / zoom,
  };
}

export function canvasToScreen(
  canvasX: number,
  canvasY: number,
  offset: { x: number; y: number },
  zoom: number
): { x: number; y: number } {
  return {
    x: canvasX * zoom + offset.x,
    y: canvasY * zoom + offset.y,
  };
}

export function generateRandomPosition(
  canvasWidth: number,
  canvasHeight: number,
  itemWidth: number = 250,
  itemHeight: number = 120
): { x: number; y: number } {
  const padding = 50;
  const maxX = canvasWidth - itemWidth - padding;
  const maxY = canvasHeight - itemHeight - padding;
  
  return {
    x: Math.random() * Math.max(maxX - padding, 100) + padding,
    y: Math.random() * Math.max(maxY - padding, 100) + padding,
  };
}

export function isPointInRect(
  pointX: number,
  pointY: number,
  rectX: number,
  rectY: number,
  rectWidth: number,
  rectHeight: number
): boolean {
  return (
    pointX >= rectX &&
    pointX <= rectX + rectWidth &&
    pointY >= rectY &&
    pointY <= rectY + rectHeight
  );
}

export function getViewportBounds(
  offset: { x: number; y: number },
  zoom: number,
  viewportWidth: number,
  viewportHeight: number
): { x: number; y: number; width: number; height: number } {
  return {
    x: -offset.x / zoom,
    y: -offset.y / zoom,
    width: viewportWidth / zoom,
    height: viewportHeight / zoom,
  };
}
