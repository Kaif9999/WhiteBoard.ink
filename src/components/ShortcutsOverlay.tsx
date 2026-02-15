import { X } from 'lucide-react';

interface ShortcutsOverlayProps {
  onDismiss: () => void;
}

const shortcuts = [
  { category: 'Tools', items: [
    { key: 'V', description: 'Select tool' },
    { key: 'R', description: 'Rectangle' },
    { key: 'E', description: 'Ellipse' },
    { key: 'D', description: 'Diamond' },
    { key: 'A', description: 'Arrow' },
    { key: 'L', description: 'Line' },
    { key: 'P', description: 'Pencil / Draw' },
    { key: 'T', description: 'Text' },
    { key: 'X', description: 'Eraser' },
  ]},
  { category: 'Actions', items: [
    { key: 'Ctrl+Z', description: 'Undo' },
    { key: 'Ctrl+Shift+Z', description: 'Redo' },
    { key: 'Ctrl+D', description: 'Duplicate' },
    { key: 'Del / Backspace', description: 'Delete selected' },
    { key: 'Ctrl+A', description: 'Select all' },
    { key: 'Esc', description: 'Deselect' },
  ]},
  { category: 'View', items: [
    { key: 'Ctrl+Scroll', description: 'Zoom in/out' },
    { key: 'Scroll', description: 'Pan canvas' },
    { key: 'Space + Drag', description: 'Pan canvas' },
    { key: 'Alt+Drag', description: 'Pan canvas' },
  ]},
  { category: 'Canvas', items: [
    { key: 'Ctrl+S', description: 'Save to browser' },
    { key: 'Ctrl+E', description: 'Export PNG' },
  ]},
];

export function ShortcutsOverlay({ onDismiss }: ShortcutsOverlayProps) {
  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onDismiss}
    >
      <div 
        className="bg-white rounded-3xl shadow-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Keyboard Shortcuts</h2>
          <button
            onClick={onDismiss}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          {shortcuts.map((section) => (
            <div key={section.category}>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {section.category}
              </h3>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{item.description}</span>
                    <kbd className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-mono rounded-lg">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <p className="text-center text-gray-400 text-xs mt-6">
          Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">Esc</kbd> to close
        </p>
      </div>
    </div>
  );
}
