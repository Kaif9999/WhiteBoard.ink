import { useState, useCallback, useEffect, useRef } from 'react';
import { Tool, ShapeStyle, DEFAULT_STYLE } from './types';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { Canvas } from './components/Canvas';
import { SplashScreen } from './components/SplashScreen';
import { ShortcutsOverlay } from './components/ShortcutsOverlay';
import { useSounds } from './hooks/useSounds';
import { 
  Undo2, 
  Redo2, 
  Download, 
  Trash2,
  ZoomIn, 
  ZoomOut,
  Maximize,
  Save
} from 'lucide-react';

const STORAGE_KEY = 'whiteboard_canvas_state';

function App() {
  const [tool, setTool] = useState<Tool>('select');
  const [style, setStyle] = useState<ShapeStyle>(DEFAULT_STYLE);
  const [hasSelection, setHasSelection] = useState(false);
  const [selectedObject, setSelectedObject] = useState<any>(null);
  const [zoom, setZoom] = useState(100);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  
  const canvasRef = useRef<any>(null);
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  
  // Sound effects
  const sounds = useSounds();

  // Handle canvas click to dismiss splash
  const handleCanvasClick = useCallback(() => {
    if (showSplash) {
      setShowSplash(false);
    }
  }, [showSplash]);

  // Save canvas state to localStorage
  const saveToLocalStorage = useCallback(() => {
    if (!canvasRef.current) return;
    
    const json = JSON.stringify(canvasRef.current.toJSON());
    localStorage.setItem(STORAGE_KEY, json);
  }, []);

  // Save canvas state to history
  const saveToHistory = useCallback(() => {
    if (!canvasRef.current) return;
    
    const json = JSON.stringify(canvasRef.current.toJSON());
    
    // Remove any redo states
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    }
    
    historyRef.current.push(json);
    historyIndexRef.current = historyRef.current.length - 1;
    
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
    
    // Also save to localStorage
    localStorage.setItem(STORAGE_KEY, json);
  }, []);

  // Load canvas from history
  const loadFromHistory = useCallback(async (index: number) => {
    if (!canvasRef.current || index < 0 || index >= historyRef.current.length) return;
    
    const json = historyRef.current[index];
    await canvasRef.current.loadFromJSON(json);
    canvasRef.current.renderAll();
    historyIndexRef.current = index;
    
    setCanUndo(index > 0);
    setCanRedo(index < historyRef.current.length - 1);
    
    sounds.playUndo();
  }, [sounds]);

  const handleUndo = useCallback(() => {
    if (canUndo) {
      loadFromHistory(historyIndexRef.current - 1);
    }
  }, [canUndo, loadFromHistory]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      loadFromHistory(historyIndexRef.current + 1);
    }
  }, [canRedo, loadFromHistory]);

  // Handle canvas reference
  const handleCanvasReady = useCallback(async (canvas: any) => {
    console.log('Canvas ready!');
    canvasRef.current = canvas;
    
    // Check for saved canvas in localStorage
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        await canvas.loadFromJSON(savedState);
        canvas.renderAll();
        historyRef.current = [savedState];
        historyIndexRef.current = 0;
      } catch (err) {
        console.error('Failed to load saved canvas:', err);
        // Initialize with empty canvas
        const json = JSON.stringify(canvas.toJSON());
        historyRef.current = [json];
        historyIndexRef.current = 0;
      }
    } else {
      // Initialize history with empty canvas
      const json = JSON.stringify(canvas.toJSON());
      historyRef.current = [json];
      historyIndexRef.current = 0;
    }
    
    setIsLoaded(true);
  }, []);

  // Handle selection change
  const handleSelectionChange = useCallback((hasSel: boolean, obj: any) => {
    setHasSelection(hasSel);
    setSelectedObject(obj);
    
    if (obj) {
      const fill = obj.fill as string;
      const stroke = obj.stroke as string;
      const strokeWidth = obj.strokeWidth || 2;
      const opacity = obj.opacity || 1;
      
      setStyle({
        fillColor: typeof fill === 'string' ? fill : '#ffffff',
        strokeColor: typeof stroke === 'string' ? stroke : '#000000',
        strokeWidth,
        opacity,
      });
    }
  }, []);

  // Handle tool change
  const handleToolChange = useCallback((newTool: Tool) => {
    setTool(newTool);
    sounds.playToolSelect();
  }, [sounds]);

  // Handle delete
  const handleDelete = useCallback(() => {
    if (!canvasRef.current) return;
    const activeObjects = canvasRef.current.getActiveObjects();
    if (activeObjects.length > 0) {
      activeObjects.forEach((obj: any) => {
        canvasRef.current?.remove(obj);
      });
      canvasRef.current.discardActiveObject();
      canvasRef.current.renderAll();
      saveToHistory();
      sounds.playDelete();
    }
  }, [saveToHistory, sounds]);

  // Handle duplicate
  const handleDuplicate = useCallback(() => {
    if (!canvasRef.current || !selectedObject) return;
    
    selectedObject.clone((cloned: any) => {
      cloned.set({
        left: (selectedObject.left || 0) + 20,
        top: (selectedObject.top || 0) + 20,
      });
      canvasRef.current.add(cloned);
      canvasRef.current.setActiveObject(cloned);
      canvasRef.current.renderAll();
      saveToHistory();
      sounds.playShapeCreate();
    });
  }, [selectedObject, saveToHistory, sounds]);

  // Handle bring forward
  const handleBringForward = useCallback(() => {
    if (!canvasRef.current || !selectedObject) return;
    canvasRef.current.bringForward(selectedObject);
    canvasRef.current.renderAll();
    saveToHistory();
    sounds.playToolSelect();
  }, [selectedObject, saveToHistory, sounds]);

  // Handle send backward
  const handleSendBackward = useCallback(() => {
    if (!canvasRef.current || !selectedObject) return;
    canvasRef.current.sendBackwards(selectedObject);
    canvasRef.current.renderAll();
    saveToHistory();
    sounds.playToolSelect();
  }, [selectedObject, saveToHistory, sounds]);

  // Handle export
  const handleExport = useCallback(() => {
    if (!canvasRef.current) return;
    
    const dataUrl = canvasRef.current.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 2,
    });
    
    const link = document.createElement('a');
    link.download = 'whiteboard.png';
    link.href = dataUrl;
    link.click();
    
    sounds.playShapeCreate();
  }, [sounds]);

  // Handle zoom from buttons
  const handleZoom = useCallback(async (delta: number) => {
    if (!canvasRef.current) return;
    
    const currentZoom = canvasRef.current.getZoom();
    let newZoom = currentZoom * (delta > 0 ? 0.9 : 1.1);
    newZoom = Math.max(0.1, Math.min(10, newZoom));
    
    const center = canvasRef.current.getCenter();
    
    // Dynamic import fabric for zoom
    const fabricModule = await import('fabric');
    const fabric = fabricModule.default?.fabric || fabricModule.fabric || fabricModule;
    
    canvasRef.current.zoomToPoint(
      new fabric.Point(center.left, center.top),
      newZoom
    );
    
    setZoom(Math.round(newZoom * 100));
  }, []);

  // Handle clear canvas
  const handleClear = useCallback(() => {
    if (!canvasRef.current) return;
    
    if (confirm('Are you sure you want to clear the canvas? This cannot be undone.')) {
      canvasRef.current.clear();
      canvasRef.current.backgroundColor = isDarkMode ? '#1e293b' : '#f8fafc';
      canvasRef.current.renderAll();
      saveToHistory();
      sounds.playDelete();
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [saveToHistory, sounds, isDarkMode]);

  // Handle dark mode toggle
  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
    sounds.playToolSelect();
  }, [sounds]);

  // Handle grid toggle
  const handleToggleGrid = useCallback(() => {
    setShowGrid(prev => !prev);
    sounds.playToolSelect();
  }, [sounds]);

  // Apply dark mode to canvas
  useEffect(() => {
    if (!canvasRef.current) return;
    
    const bgColor = isDarkMode ? '#1e293b' : '#f8fafc';
    const gridColor = isDarkMode ? '#475569' : '#e5e5e5';
    
    if (showGrid) {
      const gridSize = 20;
      const dotSize = 1;
      
      const patternCanvas = document.createElement('canvas');
      patternCanvas.width = gridSize;
      patternCanvas.height = gridSize;
      const ctx = patternCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = gridColor;
        ctx.beginPath();
        ctx.arc(gridSize / 2, gridSize / 2, dotSize, 0, 2 * Math.PI);
        ctx.fill();
      }
      
      const fabricObj = (window as any).fabric;
      const pattern = fabricObj?.Pattern ? new fabricObj.Pattern({
        source: patternCanvas,
        repeat: 'repeat',
      }) : null;
      
      if (pattern) {
        canvasRef.current.setBackgroundColor(pattern, canvasRef.current.renderAll.bind(canvasRef.current));
      }
    } else {
      canvasRef.current.setBackgroundColor(bgColor, canvasRef.current.renderAll.bind(canvasRef.current));
    }
  }, [isDarkMode, showGrid]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Show shortcuts overlay
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setShowShortcuts(true);
        return;
      }
      
      // Close shortcuts with Escape
      if (e.key === 'Escape') {
        if (showShortcuts) {
          setShowShortcuts(false);
          return;
        }
      }
      
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      if (!e.ctrlKey && !e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'v': handleToolChange('select'); break;
          case 'r': handleToolChange('rectangle'); break;
          case 'e': handleToolChange('ellipse'); break;
          case 'd': handleToolChange('diamond'); break;
          case 'a': handleToolChange('arrow'); break;
          case 'l': handleToolChange('line'); break;
          case 'p': handleToolChange('pencil'); break;
          case 't': handleToolChange('text'); break;
          case 'x': handleToolChange('eraser'); break;
          case 'delete':
          case 'backspace':
            if (hasSelection) {
              e.preventDefault();
              handleDelete();
            }
            break;
        }
      }
      
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault();
          if (e.shiftKey) {
            handleRedo();
          } else {
            handleUndo();
          }
        }
        if (e.key === 'd' && hasSelection) {
          e.preventDefault();
          handleDuplicate();
        }
        if (e.key === 's') {
          e.preventDefault();
          saveToLocalStorage();
          sounds.playToolSelect();
        }
        if (e.key === 'e') {
          e.preventDefault();
          handleExport();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasSelection, handleDelete, handleUndo, handleRedo, handleToolChange, handleDuplicate, saveToLocalStorage, handleExport, sounds, showShortcuts]);

  return (
    <div className={`w-screen h-screen relative overflow-hidden ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* Canvas */}
      <Canvas
        tool={tool}
        style={style}
        onSelectionChange={handleSelectionChange}
        onCanvasChange={saveToHistory}
        onCanvasReady={handleCanvasReady}
        onCanvasClick={handleCanvasClick}
        onZoomChange={(newZoom) => setZoom(newZoom)}
        onDrawing={() => sounds.playPencil()}
        onShapeCreate={() => sounds.playShapeCreate()}
        showGrid={showGrid}
        isDarkMode={isDarkMode}
      />
      
      {/* Splash Overlay - shown when canvas is empty */}
      {showSplash && isLoaded && <SplashScreen onDismiss={handleCanvasClick} />}
      
      {/* Shortcuts Overlay */}
      {showShortcuts && <ShortcutsOverlay onDismiss={() => setShowShortcuts(false)} />}
      
      {/* Top Bar */}
      <div className={`fixed top-4 left-1/2 -translate-x-1/2 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} rounded-xl shadow-lg border px-4 py-2 flex items-center gap-2 z-50`}>
        <button
          onClick={handleUndo}
          disabled={!canUndo}
          className={`p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed ${isDarkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-gray-600'}`}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={18} />
        </button>
        <button
          onClick={handleRedo}
          disabled={!canRedo}
          className={`p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed ${isDarkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-gray-600'}`}
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 size={18} />
        </button>
        <div className="w-px h-6 bg-gray-200" />
        <button
          onClick={handleClear}
          className="p-2 rounded-lg hover:bg-gray-100 text-red-500"
          title="Clear Canvas"
        >
          <Trash2 size={18} />
        </button>
        <button
          onClick={saveToLocalStorage}
          className={`p-2 rounded-lg hover:bg-gray-100 ${isDarkMode ? 'text-blue-400' : 'text-blue-500'}`}
          title="Save (Ctrl+S)"
        >
          <Save size={18} />
        </button>
        <div className="w-px h-6 bg-gray-200" />
        <button
          onClick={() => handleZoom(-10)}
          className={`p-2 rounded-lg hover:bg-gray-100 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}
          title="Zoom Out"
        >
          <ZoomOut size={18} />
        </button>
        <span className={`text-sm w-12 text-center ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>{zoom}%</span>
        <button
          onClick={() => handleZoom(10)}
          className={`p-2 rounded-lg hover:bg-gray-100 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}
          title="Zoom In"
        >
          <ZoomIn size={18} />
        </button>
        <button
          onClick={() => {
            setZoom(100);
            if (canvasRef.current) {
              canvasRef.current.setViewportTransform([1, 0, 0, 1, 0, 0]);
            }
          }}
          className={`p-2 rounded-lg hover:bg-gray-100 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}
          title="Reset Zoom"
        >
          <Maximize size={18} />
        </button>
        <div className="w-px h-6 bg-gray-200" />
        <button
          onClick={handleExport}
          className={`p-2 rounded-lg hover:bg-gray-100 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}
          title="Export PNG (Ctrl+E)"
        >
          <Download size={18} />
        </button>
      </div>

      {/* Toolbar */}
      <Toolbar 
        activeTool={tool} 
        onToolChange={handleToolChange}
        onToolSelect={() => sounds.playToolSelect()}
        isDarkMode={isDarkMode}
      />
      
      {/* Properties Panel */}
      <PropertiesPanel 
        style={style} 
        onStyleChange={setStyle}
        hasSelection={hasSelection}
        onBringForward={handleBringForward}
        onSendBackward={handleSendBackward}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        showGrid={showGrid}
        onToggleGrid={handleToggleGrid}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onShowShortcuts={() => setShowShortcuts(true)}
      />
      
      {/* Debug info */}
      {!isLoaded && (
        <div className={`fixed bottom-4 left-4 ${isDarkMode ? 'bg-yellow-900 text-yellow-100' : 'bg-yellow-100'} p-4 rounded-lg text-sm`}>
          Loading canvas...
        </div>
      )}
    </div>
  );
}

export default App;
