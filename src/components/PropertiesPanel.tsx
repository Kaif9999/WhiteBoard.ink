import { ShapeStyle, COLORS, FILL_COLORS } from '../types';
import { 
  ChevronUp, 
  ChevronDown, 
  Copy, 
  Trash2,
  Grid3X3,
  Moon,
  Sun,
  Keyboard
} from 'lucide-react';

interface PropertiesPanelProps {
  style: ShapeStyle;
  onStyleChange: (style: ShapeStyle) => void;
  hasSelection: boolean;
  onBringForward?: () => void;
  onSendBackward?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onShowShortcuts?: () => void;
}

export function PropertiesPanel({ 
  style, 
  onStyleChange, 
  hasSelection,
  onBringForward,
  onSendBackward,
  onDuplicate,
  onDelete,
  showGrid,
  onToggleGrid,
  isDarkMode,
  onToggleDarkMode,
  onShowShortcuts,
}: PropertiesPanelProps) {
  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 p-4 w-60 z-50">
      <div className="space-y-5">
        {/* Quick Actions - always visible */}
        <div className="flex gap-1">
          <button
            onClick={onToggleDarkMode}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium transition-all"
            title={isDarkMode ? 'Light mode' : 'Dark mode'}
          >
            {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
            <span>{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>
          <button
            onClick={onToggleGrid}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium transition-all ${
              showGrid ? 'bg-gray-800 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            title="Toggle grid"
          >
            <Grid3X3 size={14} />
            <span>Grid</span>
          </button>
        </div>

        {/* Layer Controls - only when selection */}
        {hasSelection && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Layer</label>
            <div className="flex gap-1">
              <button
                onClick={onBringForward}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition-all"
                title="Bring forward"
              >
                <ChevronUp size={14} />
                <span>Forward</span>
              </button>
              <button
                onClick={onSendBackward}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition-all"
                title="Send backward"
              >
                <ChevronDown size={14} />
                <span>Back</span>
              </button>
            </div>
            <div className="flex gap-1">
              <button
                onClick={onDuplicate}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition-all"
                title="Duplicate (Ctrl+D)"
              >
                <Copy size={14} />
                <span>Duplicate</span>
              </button>
              <button
                onClick={onDelete}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-xs transition-all"
                title="Delete (Del)"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}

        <div className="w-full h-px bg-gray-200" />

        {/* Stroke Color */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div 
              className="w-4 h-4 rounded-full border border-gray-300"
              style={{ backgroundColor: style.strokeColor }}
            />
            <label className="text-xs font-semibold text-gray-600">Stroke</label>
          </div>
          <div className="flex gap-1.5 flex-wrap ml-6">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => onStyleChange({ ...style, strokeColor: color })}
                className={`
                  w-5 h-5 rounded-full transition-all hover:scale-110
                  ${style.strokeColor === color ? 'ring-2 ring-offset-1 ring-gray-400' : ''}
                `}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Fill Color */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div 
              className="w-4 h-4 rounded-full border border-gray-300 overflow-hidden"
              style={{ 
                backgroundColor: style.fillColor === 'transparent' ? '#fff' : style.fillColor,
                backgroundImage: style.fillColor === 'transparent' 
                  ? 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)' 
                  : 'none',
                backgroundSize: style.fillColor === 'transparent' ? '6px 6px' : 'auto',
              }}
            />
            <label className="text-xs font-semibold text-gray-600">Fill</label>
          </div>
          <div className="flex gap-1.5 flex-wrap ml-6">
            {FILL_COLORS.map((color, idx) => (
              <button
                key={idx}
                onClick={() => onStyleChange({ ...style, fillColor: color })}
                className={`
                  w-5 h-5 rounded-full transition-all hover:scale-110 border border-gray-200
                  ${style.fillColor === color ? 'ring-2 ring-offset-1 ring-gray-400' : ''}
                `}
                style={{ 
                  backgroundColor: color === 'transparent' ? '#fff' : color,
                  backgroundImage: color === 'transparent' 
                    ? 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)' 
                    : 'none',
                  backgroundSize: color === 'transparent' ? '6px 6px' : 'auto',
                }}
                title={color === 'transparent' ? 'Transparent' : color}
              />
            ))}
          </div>
        </div>

        {/* Stroke Width */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded-full bg-gray-800 flex items-center justify-center"
              >
                <div 
                  className="rounded-full bg-white"
                  style={{ width: Math.min(style.strokeWidth + 2, 16), height: Math.min(style.strokeWidth + 2, 16) }}
                />
              </div>
              <label className="text-xs font-semibold text-gray-600">Stroke</label>
            </div>
            <span className="text-xs text-gray-400">{style.strokeWidth}px</span>
          </div>
          <div className="flex gap-1 ml-6">
            {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((width) => (
              <button
                key={width}
                onClick={() => onStyleChange({ ...style, strokeWidth: width })}
                className={`
                  flex-1 h-6 rounded flex items-center justify-center transition-all hover:bg-gray-100
                  ${style.strokeWidth === width ? 'bg-gray-200' : ''}
                `}
                title={`${width}px`}
              >
                <div 
                  className="rounded-full bg-gray-600"
                  style={{ width: Math.min(width + 2, 14), height: Math.min(width + 2, 14) }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Opacity */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gray-800 flex items-center justify-center overflow-hidden"> 
                <div 
                  className="w-full h-full"
                  style={{ opacity: style.opacity, backgroundColor: '#6366f1' }}
                />
              </div>
              <label className="text-xs font-semibold text-gray-600">Opacity</label>
            </div>
            <span className="text-xs text-gray-400">{Math.round(style.opacity * 100)}%</span>
          </div>
          <div className="flex gap-1 ml-6">
            {[0.25, 0.5, 0.75, 1].map((opacity) => (
              <button
                key={opacity}
                onClick={() => onStyleChange({ ...style, opacity })}
                className={`
                  flex-1 h-6 rounded transition-all hover:bg-gray-100 flex items-center justify-center
                  ${style.opacity === opacity ? 'bg-gray-200' : ''}
                `}
                title={`${Math.round(opacity * 100)}%`}
              >
                <div 
                  className="w-full h-1.5 rounded-full bg-indigo-500"
                  style={{ opacity: opacity }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Hint for keyboard shortcuts */}
        <button
          onClick={onShowShortcuts}
          className="w-full flex items-center justify-center gap-2 py-2 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Keyboard size={12} />
          <span>Press ? for shortcuts</span>
        </button>

        {!hasSelection && (
          <p className="text-xs text-gray-400 italic text-center pt-1">
            Select an object to edit
          </p>
        )}
      </div>
    </div>
  );
}
