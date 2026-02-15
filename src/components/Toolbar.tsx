import { 
  MousePointer2, 
  Square, 
  Circle, 
  Diamond, 
  ArrowRight, 
  Minus, 
  Pencil, 
  Type,
  Eraser,
  Layers
} from 'lucide-react';
import { Tool } from '../types';

interface ToolbarProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
  onToolSelect?: () => void;
  isDarkMode?: boolean;
}

const tools: { id: Tool; icon: React.ReactNode; label: string; shortcut: string }[] = [
  { id: 'select', icon: <MousePointer2 size={18} />, label: 'Select', shortcut: 'V' },
  { id: 'rectangle', icon: <Square size={18} />, label: 'Rectangle', shortcut: 'R' },
  { id: 'ellipse', icon: <Circle size={18} />, label: 'Ellipse', shortcut: 'E' },
  { id: 'diamond', icon: <Diamond size={18} />, label: 'Diamond', shortcut: 'D' },
  { id: 'arrow', icon: <ArrowRight size={18} />, label: 'Arrow', shortcut: 'A' },
  { id: 'line', icon: <Minus size={18} />, label: 'Line', shortcut: 'L' },
  { id: 'pencil', icon: <Pencil size={18} />, label: 'Draw', shortcut: 'P' },
  { id: 'text', icon: <Type size={18} />, label: 'Text', shortcut: 'T' },
  { id: 'eraser', icon: <Eraser size={18} />, label: 'Eraser', shortcut: 'X' },
];

function Tooltip({ label, shortcut, position }: { label: string; shortcut: string; position: 'left' | 'right' }) {
  return (
    <div
      className={`
        absolute top-1/2 -translate-y-1/2
        ${position === 'left' ? 'left-full ml-3' : 'right-full mr-3'}
        bg-gray-900 text-white text-xs px-2.5 py-1.5 rounded-lg
        whitespace-nowrap flex items-center gap-2
        opacity-0 pointer-events-none transition-opacity duration-150
        group-hover:opacity-100 z-50
        shadow-lg
      `}
    >
      <span>{label}</span>
      <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-[10px] font-mono">{shortcut}</kbd>
    </div>
  );
}

export function Toolbar({ activeTool, onToolChange, onToolSelect, isDarkMode = false }: ToolbarProps) {

  const handleToolClick = (tool: Tool) => {
    onToolSelect?.();
    onToolChange(tool);
  };

  return (
    <div className="fixed left-4 top-1/2 -translate-y-1/2 z-50">
      <div className={`backdrop-blur-xl rounded-2xl shadow-xl p-1.5 flex flex-col gap-0.5 ${
        isDarkMode 
          ? 'bg-slate-800/90 border border-slate-700' 
          : 'bg-white/90 border border-gray-200/50'
      }`}>
        {tools.map((tool) => (
          <div
            key={tool.id}
            className="group relative"
          >
            <button
              onClick={() => handleToolClick(tool.id)}
              className={`
                p-2.5 rounded-xl transition-all duration-150
                ${activeTool === tool.id 
                  ? isDarkMode 
                    ? 'bg-indigo-600 text-white shadow-md scale-105' 
                    : 'bg-gray-800 text-white shadow-md scale-105'
                  : isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:scale-105'
                    : 'text-gray-600 hover:bg-gray-100 hover:scale-105'
                }
              `}
              title={`${tool.label} (${tool.shortcut})`}
            >
              {tool.icon}
            </button>
            <Tooltip 
              label={tool.label} 
              shortcut={tool.shortcut} 
              position="right" 
            />
          </div>
        ))}
        
        <div className={`w-full h-px my-1 ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'}`} />
        
        {/* Hint button */}
        <div className="group relative">
          <button
            className={`p-2.5 rounded-xl transition-all duration-150 ${
              isDarkMode 
                ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-700' 
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
            title="Keyboard shortcuts"
          >
            <Layers size={18} />
          </button>
          <Tooltip label="Shortcuts" shortcut="?" position="right" />
        </div>
      </div>
    </div>
  );
}
