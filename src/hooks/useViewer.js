import { useState, useCallback, useRef } from 'react';

export const TOOLS = {
  WINDOW: 'window',
  ZOOM: 'zoom',
  PAN: 'pan',
  MEASURE: 'measure',
};

export function useViewer(meta) {
  const [tool, setTool] = useState(TOOLS.WINDOW);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [wc, setWc] = useState(null);
  const [ww, setWw] = useState(null);
  const [measureStart, setMeasureStart] = useState(null);
  const [measureEnd, setMeasureEnd] = useState(null);

  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const dragStartWc = useRef(0);
  const dragStartWw = useRef(0);
  const dragStartPan = useRef({ x: 0, y: 0 });

  const currentWc = wc ?? meta?.windowCenter ?? 128;
  const currentWw = ww ?? meta?.windowWidth ?? 256;

  const resetView = useCallback(() => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setWc(null);
    setWw(null);
    setMeasureStart(null);
    setMeasureEnd(null);
  }, []);

  const getImageCoords = useCallback((canvas, clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const x = (cx - canvas.width / 2 - panX) / zoom + (meta?.columns || 512) / 2;
    const y = (cy - canvas.height / 2 - panY) / zoom + (meta?.rows || 512) / 2;
    return { x, y };
  }, [zoom, panX, panY, meta]);

  const handleMouseDown = useCallback((e, canvas) => {
    isDragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    dragStartWc.current = currentWc;
    dragStartWw.current = currentWw;
    dragStartPan.current = { x: panX, y: panY };

    if (tool === TOOLS.MEASURE) {
      const coords = getImageCoords(canvas, e.clientX, e.clientY);
      setMeasureStart(coords);
      setMeasureEnd(null);
    }
  }, [tool, currentWc, currentWw, panX, panY, getImageCoords]);

  const handleMouseMove = useCallback((e, canvas) => {
    if (!isDragging.current) return;

    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    switch (tool) {
      case TOOLS.WINDOW: {
        const sensitivity = 2;
        const range = (1 << (meta?.bitsStored || 16));
        setWc(dragStartWc.current + dx * sensitivity);
        setWw(Math.max(1, dragStartWw.current + dy * sensitivity));
        break;
      }
      case TOOLS.PAN: {
        setPanX(dragStartPan.current.x + dx);
        setPanY(dragStartPan.current.y + dy);
        break;
      }
      case TOOLS.MEASURE: {
        const coords = getImageCoords(canvas, e.clientX, e.clientY);
        setMeasureEnd(coords);
        break;
      }
      default:
        break;
    }
  }, [tool, meta, getImageCoords]);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleWheel = useCallback((e) => {
    if (tool !== TOOLS.ZOOM) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom((z) => {
      const newZoom = z * factor;
      return Math.max(0.1, Math.min(20, newZoom));
    });
  }, [tool]);

  return {
    tool,
    setTool,
    zoom,
    panX,
    panY,
    wc: currentWc,
    ww: currentWw,
    setWc,
    setWw,
    measureStart,
    measureEnd,
    setMeasureStart,
    setMeasureEnd,
    resetView,
    viewerState: { zoom, panX, panY, wc: currentWc, ww: currentWw, measureStart, measureEnd },
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
  };
}
