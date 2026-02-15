import { useEffect, useRef, useState } from 'react';
import { Tool, ShapeStyle } from '../types';

interface CanvasProps {
  tool: Tool;
  style: ShapeStyle;
  onSelectionChange: (hasSelection: boolean, selectedObject: any) => void;
  onCanvasChange: () => void;
  onCanvasReady: (canvas: any) => void;
  onCanvasClick?: () => void;
  onZoomChange?: (zoom: number) => void;
  onDrawing?: () => void;
  onShapeCreate?: () => void;
  showGrid?: boolean;
  isDarkMode?: boolean;
}

export function Canvas({ 
  tool, 
  style, 
  onSelectionChange, 
  onCanvasChange, 
  onCanvasReady, 
  onCanvasClick, 
  onZoomChange,
  onDrawing,
  onShapeCreate,
  showGrid = true,
  isDarkMode = false,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasInstanceRef = useRef<any>(null);
  const isInitializedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [fabric, setFabric] = useState<any>(null);

  // Load fabric dynamically
  useEffect(() => {
    let mounted = true;
    
    const loadFabric = async () => {
      try {
        const fabricModule = await import('fabric');
        const fabricObj = fabricModule.default?.fabric || fabricModule.fabric || fabricModule;
        
        if (mounted) {
          setFabric(() => fabricObj);
        }
      } catch (err) {
        console.error('Failed to load fabric:', err);
        if (mounted) {
          setError('Failed to load fabric library');
        }
      }
    };
    
    loadFabric();
    
    return () => {
      mounted = false;
    };
  }, []);

  // Initialize canvas once fabric is loaded
  useEffect(() => {
    if (!fabric || !canvasRef.current || isInitializedRef.current) return;
    isInitializedRef.current = true;

    try {
      const canvas = new fabric.Canvas(canvasRef.current, {
        backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc',
        selection: true,
        preserveObjectStacking: true,
      });

      canvasInstanceRef.current = canvas;
      onCanvasReady(canvas);

      // Handle selection events
      canvas.on('selection:created', (e: any) => {
        onSelectionChange(true, e.selected?.[0] || null);
      });

      canvas.on('selection:updated', (e: any) => {
        onSelectionChange(true, e.selected?.[0] || null);
      });

      canvas.on('selection:cleared', () => {
        onSelectionChange(false, null);
      });

      // Handle canvas click on empty area
      canvas.on('mouse:down', (opt: any) => {
        // If clicked on empty canvas (no target), notify parent
        if (!opt.target && onCanvasClick) {
          onCanvasClick();
        }
      });

      canvas.on('object:modified', () => onCanvasChange());
      canvas.on('object:added', () => onCanvasChange());
      canvas.on('object:removed', () => onCanvasChange());

      // Zoom and pan with mouse wheel / trackpad (Excalidraw-style)
      canvas.on('mouse:wheel', (opt: any) => {
        const e = opt.e;
        const deltaX = e.deltaX || 0;
        const deltaY = e.deltaY || 0;
        
        // Check if Ctrl/Cmd is pressed - zoom mode (like Excalidraw)
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          
          // Smooth zoom
          const zoomFactor = deltaY > 0 ? 0.9 : 1.1;
          let newZoom = canvas.getZoom() * zoomFactor;
          newZoom = Math.max(0.1, Math.min(10, newZoom));
          
          const pointer = canvas.getPointer(e);
          canvas.zoomToPoint(new fabric.Point(pointer.x, pointer.y), newZoom);
          
          if (onZoomChange) {
            onZoomChange(Math.round(newZoom * 100));
          }
        } else {
          // Pan mode (Excalidraw-style)
          e.preventDefault();
          
          const vpt = canvas.viewportTransform;
          if (vpt) {
            // Shift + wheel = horizontal scroll, just wheel = vertical scroll
            if (e.shiftKey) {
              vpt[4] += deltaY || deltaX;
            } else {
              vpt[4] += deltaX;
              vpt[5] += deltaY;
            }
            canvas.requestRenderAll();
          }
        }
        
        e.stopPropagation();
      });

      // Pan with mouse drag
      let isPanning = false;
      let lastPosX = 0;
      let lastPosY = 0;

      canvas.on('mouse:down', (opt: any) => {
        const e = opt.e;
        // Start panning with: middle button, or space+click, or alt+click
        if (e.button === 1 || (e.button === 0 && (e.altKey || e.spaceKey))) {
          isPanning = true;
          canvas.selection = false;
          lastPosX = e.clientX;
          lastPosY = e.clientY;
          canvas.defaultCursor = 'grab';
          canvas.discardActiveObject();
          canvas.requestRenderAll();
        }
      });

      canvas.on('mouse:move', (opt: any) => {
        if (isPanning) {
          const e = opt.e;
          const vpt = canvas.viewportTransform;
          if (vpt) {
            // Smooth panning
            vpt[4] += e.clientX - lastPosX;
            vpt[5] += e.clientY - lastPosY;
            canvas.requestRenderAll();
            lastPosX = e.clientX;
            lastPosY = e.clientY;
          }
        }
      });

      canvas.on('mouse:up', () => {
        isPanning = false;
        canvas.selection = true;
        canvas.defaultCursor = 'default';
      });

      // Handle pointer events for trackpad gestures
      canvas.upperCanvasEl.addEventListener('wheel', (e: Event) => {
        e.preventDefault();
      }, { passive: false });

      // Global wheel event handler to prevent page scroll
      window.addEventListener('wheel', (e: Event) => {
        // Only prevent if we're over the canvas
        if ((e.target as HTMLElement).closest('.canvas-container')) {
          e.preventDefault();
        }
      }, { passive: false });

      // Space + drag panning support
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Space' && !e.repeat) {
          canvas.defaultCursor = 'grab';
          canvas.selection = false;
        }
      };
      
      const handleKeyUp = (e: KeyboardEvent) => {
        if (e.code === 'Space') {
          canvas.defaultCursor = tool === 'select' ? 'default' : 'crosshair';
          canvas.selection = tool === 'select';
        }
      };
      
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);

      // Resize canvas
      const resizeCanvas = () => {
        canvas.setDimensions({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      return () => {
        window.removeEventListener('resize', resizeCanvas);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('wheel', () => {});
        canvas.dispose();
      };
    } catch (err: any) {
      console.error('Canvas init error:', err);
      setError(err.message);
    }
  }, [fabric]); // Only re-run when fabric loads

  // Handle dark mode and grid changes - separate effect for reactivity
  useEffect(() => {
    const canvas = canvasInstanceRef.current;
    if (!canvas || !fabric) return;

    const updateBackground = () => {
      const bgColor = isDarkMode ? '#1e293b' : '#f8fafc';
      
      if (showGrid) {
        const gridSize = 20;
        const dotSize = 1;
        const gridColor = isDarkMode ? '#475569' : '#e5e5e5';
        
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
        
        const pattern = new fabric.Pattern({
          source: patternCanvas,
          repeat: 'repeat',
        });
        
        canvas.setBackgroundColor(pattern, canvas.renderAll.bind(canvas));
      } else {
        canvas.setBackgroundColor(bgColor, canvas.renderAll.bind(canvas));
      }
    };

    updateBackground();
  }, [isDarkMode, showGrid, fabric]);

  // Handle keyboard events for space panning
  useEffect(() => {
    const canvas = canvasInstanceRef.current;
    if (!canvas) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        canvas.defaultCursor = 'grab';
        canvas.selection = false;
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        canvas.defaultCursor = tool === 'select' ? 'default' : 'crosshair';
        canvas.selection = tool === 'select';
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [tool]);

  // Tool change handler
  useEffect(() => {
    const canvas = canvasInstanceRef.current;
    if (!canvas) return;

    canvas.isDrawingMode = false;
    canvas.selection = true;

    if (tool === 'select') {
      canvas.defaultCursor = 'default';
      canvas.selection = true;
    } else if (tool === 'pencil') {
      canvas.defaultCursor = 'crosshair';
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush.color = style.strokeColor;
      canvas.freeDrawingBrush.width = style.strokeWidth;
      
      // Add drawing sound callback
      canvas.on('path:created', () => {
        if (onDrawing) onDrawing();
      });
    } else if (tool === 'text') {
      canvas.defaultCursor = 'text';
      canvas.selection = false;
    } else if (tool === 'eraser') {
      canvas.defaultCursor = 'cell';
      canvas.selection = false;
    } else {
      canvas.defaultCursor = 'crosshair';
      canvas.selection = false;
    }
  }, [tool, style]);

  // Mouse handlers for drawing shapes
  useEffect(() => {
    const canvas = canvasInstanceRef.current;
    if (!canvas || !fabric) return;

    const handleMouseDown = (opt: any) => {
      // Handle eraser tool - click to delete objects
      if (tool === 'eraser') {
        if (opt.target) {
          canvas.remove(opt.target);
          onCanvasChange();
        }
        return;
      }

      // Handle text tool - click to add editable text box (like Excalidraw)
      if (tool === 'text') {
        const pointer = canvas.getPointer(opt.e);
        // Create empty text object and enter editing mode immediately
        const textObj = new fabric.IText('', {
          left: pointer.x,
          top: pointer.y,
          fontFamily: 'Virgil, cursive',
          fontSize: 24,
          fill: style.strokeColor,
          stroke: style.strokeColor,
          strokeWidth: 0.5,
        });

        canvas.add(textObj);
        canvas.setActiveObject(textObj);
        textObj.enterEditing();
        textObj.selectAll();
        onCanvasChange();
        return;
      }

      if (tool === 'select' || tool === 'pencil') return;

      const pointer = canvas.getPointer(opt.e);
      const startX = pointer.x;
      const startY = pointer.y;

      let obj: any = null;

      if (tool === 'rectangle') {
        obj = new fabric.Rect({
          left: startX, top: startY, width: 0, height: 0,
          fill: style.fillColor, stroke: style.strokeColor,
          strokeWidth: style.strokeWidth, opacity: style.opacity,
          rx: 3, ry: 3,
        });
      } else if (tool === 'ellipse') {
        obj = new fabric.Ellipse({
          left: startX, top: startY, rx: 0, ry: 0,
          fill: style.fillColor, stroke: style.strokeColor,
          strokeWidth: style.strokeWidth, opacity: style.opacity,
        });
      } else if (tool === 'diamond') {
        obj = new fabric.Rect({
          left: startX, top: startY, width: 0, height: 0,
          fill: style.fillColor, stroke: style.strokeColor,
          strokeWidth: style.strokeWidth, opacity: style.opacity, angle: 45,
        });
      } else if (tool === 'arrow' || tool === 'line') {
        obj = new fabric.Line([startX, startY, startX, startY], {
          stroke: style.strokeColor, strokeWidth: style.strokeWidth, opacity: style.opacity,
        });
      }

      if (obj) {
        canvas.add(obj);
        (canvas as any)._tempObject = obj;
        (canvas as any)._startPoint = { x: startX, y: startY };
        if (onShapeCreate) onShapeCreate();
      }
    };

    const handleMouseMove = (opt: any) => {
      const tempObj = (canvas as any)._tempObject;
      const startPt = (canvas as any)._startPoint;
      if (!tempObj || !startPt) return;

      const pointer = canvas.getPointer(opt.e);

      if (tool === 'rectangle' || tool === 'diamond') {
        const width = Math.abs(pointer.x - startPt.x);
        const height = Math.abs(pointer.y - startPt.y);
        tempObj.set({
          left: Math.min(startPt.x, pointer.x),
          top: Math.min(startPt.y, pointer.y),
          width, height,
        });
      } else if (tool === 'ellipse') {
        const rx = Math.abs(pointer.x - startPt.x) / 2;
        const ry = Math.abs(pointer.y - startPt.y) / 2;
        tempObj.set({
          left: Math.min(startPt.x, pointer.x),
          top: Math.min(startPt.y, pointer.y),
          rx, ry,
        });
      } else if (tool === 'arrow' || tool === 'line') {
        tempObj.set({ x2: pointer.x, y2: pointer.y });
      }

      canvas.renderAll();
    };

    const handleMouseUp = () => {
      const tempObj = (canvas as any)._tempObject;
      if (!tempObj) return;

      // Add arrow head for arrow tool
      if (tool === 'arrow' && tempObj instanceof fabric.Line) {
        const x1 = (tempObj as any).x1 || 0;
        const y1 = (tempObj as any).y1 || 0;
        const x2 = (tempObj as any).x2 || 0;
        const y2 = (tempObj as any).y2 || 0;
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const headLength = 15;

        const arrowHead = new fabric.Triangle({
          left: x2, top: y2, width: headLength, height: headLength,
          fill: style.strokeColor,
          angle: (angle * 180) / Math.PI + 90,
          originX: 'center', originY: 'center',
        });

        canvas.add(arrowHead);
        const group = new fabric.Group([tempObj, arrowHead], { selectable: true });
        canvas.remove(tempObj);
        canvas.remove(arrowHead);
        canvas.add(group);
      }

      (canvas as any)._tempObject = null;
      (canvas as any)._startPoint = null;
      onCanvasChange();
    };

    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);

    return () => {
      canvas.off('mouse:down', handleMouseDown);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
    };
  }, [tool, style, onCanvasChange, fabric]);

  if (error) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-red-50">
        <div className="text-red-600 p-4">
          <h2 className="font-bold">Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!fabric) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
        <div className="text-slate-600 p-4">
          Loading canvas library...
        </div>
      </div>
    );
  }

  return <canvas ref={canvasRef} className="absolute inset-0" />;
}
