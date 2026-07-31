import { useEffect, useMemo } from 'react';
import { renderDicom, drawMeasurementOverlay } from '../lib/dicom-renderer';

const MAX_CANVAS_DIM = 900;

function HUDOverlay({ fileMeta, meta, viewerState }) {
  const { wc, ww, zoom } = viewerState;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 select-none">
      <div className="absolute top-3 left-4 text-left leading-relaxed">
        {fileMeta?.patientName && (
          <div className="text-[11px] font-medium text-cyan-100/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {fileMeta.patientName}
          </div>
        )}
        {fileMeta?.patientId && (
          <div className="text-[10px] font-mono text-cyan-200/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {fileMeta.patientId}
          </div>
        )}
        {fileMeta?.modality && (
          <div className="text-[10px] text-cyan-300/50 uppercase tracking-widest drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mt-0.5">
            {fileMeta.modality}
          </div>
        )}
      </div>

      <div className="absolute top-3 right-4 text-right leading-relaxed">
        {fileMeta?.institution && (
          <div className="text-[10px] text-cyan-200/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {fileMeta.institution}
          </div>
        )}
        {fileMeta?.studyDate && (
          <div className="text-[10px] text-cyan-200/50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {fileMeta.studyDate}
          </div>
        )}
      </div>

      <div className="absolute bottom-3 left-4 leading-relaxed">
        <div className="text-[10px] font-mono text-cyan-100/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          W: {wc?.toFixed(0)} / {ww?.toFixed(0)}
        </div>
        <div className="text-[10px] font-mono text-cyan-200/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          Z: {(zoom * 100).toFixed(0)}%
        </div>
      </div>

      <div className="absolute bottom-3 right-4 text-right leading-relaxed">
        {meta?.instanceNumber != null && (
          <div className="text-[10px] font-mono text-cyan-200/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            Im: {meta.instanceNumber}
          </div>
        )}
        <div className="text-[10px] font-mono text-cyan-200/50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          {meta?.columns} x {meta?.rows}
        </div>
      </div>
    </div>
  );
}

export default function Viewer({
  meta,
  pixelData,
  viewerState,
  handlers,
  canvasRef,
  fileMeta,
  fileName,
}) {
  const canvasSize = useMemo(() => {
    if (!meta) return { w: MAX_CANVAS_DIM, h: MAX_CANVAS_DIM };
    const { columns: c, rows: r } = meta;
    if (!c || !r) return { w: MAX_CANVAS_DIM, h: MAX_CANVAS_DIM };
    let w, h;
    if (c >= r) {
      w = Math.min(c, MAX_CANVAS_DIM);
      h = Math.round(w * (r / c));
    } else {
      h = Math.min(r, MAX_CANVAS_DIM);
      w = Math.round(h * (c / r));
    }
    return { w: Math.max(w, 1), h: Math.max(h, 1) };
  }, [meta]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !meta || !pixelData) return;

    const ctx = canvas.getContext('2d');
    renderDicom(ctx, canvas, pixelData, meta, viewerState);
    drawMeasurementOverlay(ctx, canvas, meta, viewerState);
  }, [meta, pixelData, viewerState, canvasRef]);

  if (!meta || !pixelData) {
    return (
      <div className="w-full aspect-square max-w-[900px] bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-800">
        <p className="text-zinc-600 text-sm font-medium">No image data</p>
      </div>
    );
  }

  return (
    <div className="relative w-fit bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden shadow-2xl shadow-black/40">
      <canvas
        ref={canvasRef}
        width={canvasSize.w}
        height={canvasSize.h}
        onMouseDown={(e) => handlers.handleMouseDown(e, canvasRef.current)}
        onMouseMove={(e) => handlers.handleMouseMove(e, canvasRef.current)}
        onMouseUp={handlers.handleMouseUp}
        onMouseLeave={handlers.handleMouseUp}
        onWheel={handlers.handleWheel}
        className="cursor-crosshair block"
        style={{ width: canvasSize.w, height: canvasSize.h }}
      />
      <HUDOverlay fileMeta={fileMeta} meta={meta} viewerState={viewerState} />
    </div>
  );
}
