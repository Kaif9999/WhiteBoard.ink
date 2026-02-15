import { PenTool, Type, ArrowUpRight, Square, Circle, Minus, Eraser, MousePointer2 } from 'lucide-react';

interface SplashScreenProps {
  onDismiss: () => void;
}

export function SplashScreen({ onDismiss }: SplashScreenProps) {
  const tools = [
    { icon: MousePointer2, label: 'Select', key: 'V' },
    { icon: Square, label: 'Rectangle', key: 'R' },
    { icon: Circle, label: 'Ellipse', key: 'E' },
    { icon: ArrowUpRight, label: 'Arrow', key: 'A' },
    { icon: Minus, label: 'Line', key: 'L' },
    { icon: PenTool, label: 'Pencil', key: 'P' },
    { icon: Type, label: 'Text', key: 'T' },
    { icon: Eraser, label: 'Eraser', key: 'X' },
  ];

  return (
    <div
      onClick={onDismiss}
      className="absolute inset-0 flex items-center justify-center bg-slate-50/90 cursor-pointer z-10"
    >
      <div className="text-center">
        {/* Title */}
        <h1 
          className="text-6xl font-extrabold mb-4 tracking-tight"
          style={{
            fontFamily: "'Outfit', sans-serif",
            background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 60px rgba(168, 85, 247, 0.3)',
          }}
        >
          Whiteboard
        </h1>
        
        <p className="text-slate-400 text-sm mb-8 font-medium">
          Click anywhere to start drawing
        </p>

        {/* Shortcuts */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {tools.map((tool) => (
            <div
              key={tool.key}
              className="flex items-center gap-1.5 bg-white/60 backdrop-blur border border-slate-200/50 rounded-lg px-3 py-1.5 shadow-sm hover:shadow-md hover:bg-white/80 transition-all duration-200"
            >
              <tool.icon className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-xs text-slate-600 font-medium">{tool.label}</span>
              <kbd className="ml-1 px-1.5 py-0.5 bg-slate-100/80 text-slate-500 text-[10px] font-mono rounded">
                {tool.key}
              </kbd>
            </div>
          ))}
        </div>

        <p className="text-slate-400/70 text-xs">
          <span className="font-medium">Ctrl+Z</span> undo • <span className="font-medium">Ctrl+Shift+Z</span> redo
        </p>
      </div>
    </div>
  );
}
