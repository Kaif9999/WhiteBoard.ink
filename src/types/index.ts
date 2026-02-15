export type Tool = 
  | 'select' 
  | 'rectangle' 
  | 'ellipse' 
  | 'diamond' 
  | 'arrow' 
  | 'line' 
  | 'pencil' 
  | 'text'
  | 'eraser';

export interface ShapeStyle {
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  opacity: number;
}

export interface CanvasState {
  tool: Tool;
  style: ShapeStyle;
  zoom: number;
  panX: number;
  panY: number;
}

export const DEFAULT_STYLE: ShapeStyle = {
  fillColor: 'transparent',
  strokeColor: '#1e1e1e',
  strokeWidth: 2,
  opacity: 1,
};

// Excalidraw-inspired color palette
export const COLORS = [
  '#1e1e1e', // Black
  '#ffffff', // White  
  '#dc2626', // Red
  '#ea580c', // Orange
  '#ca8a04', // Yellow
  '#16a34a', // Green
  '#0891b2', // Cyan
  '#2563eb', // Blue
  '#7c3aed', // Violet
  '#db2777', // Pink
];

export const FILL_COLORS = [
  'transparent',
  '#fef2f2',
  '#fff7ed',
  '#fefce8',
  '#f0fdf4',
  '#ecfeff',
  '#eff6ff',
  '#f5f3ff',
  '#fdf2f8',
  '#1e1e1e',
];
