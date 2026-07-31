import { Sun, ZoomIn, Move, Ruler, RotateCcw } from 'lucide-react';
import { TOOLS } from '../hooks/useViewer';

const tools = [
  { id: TOOLS.WINDOW, icon: Sun, label: 'Window / Level', shortcut: 'W' },
  { id: TOOLS.ZOOM, icon: ZoomIn, label: 'Zoom', shortcut: 'Z' },
  { id: TOOLS.PAN, icon: Move, label: 'Pan', shortcut: 'P' },
  { id: TOOLS.MEASURE, icon: Ruler, label: 'Measure', shortcut: 'M' },
];

export default function ViewerToolbar({ activeTool, onToolChange, onReset, wc, ww, zoom }) {
  return (
    <div className="flex items-center gap-1 p-1.5 glass-surface border border-zinc-800/60 rounded-xl">
      <div className="flex items-center gap-1">
        {tools.map((t) => {
          const Icon = t.icon;
          const active = activeTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onToolChange(t.id)}
              title={`${t.label} (${t.shortcut})`}
              className={`
                relative p-2 rounded-lg transition-all duration-200
                ${
                  active
                    ? 'text-brand-400 bg-brand-500/10 ring-1 ring-brand-500/40 shadow-[0_0_12px_rgba(34,211,238,0.08)]'
                    : 'text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800/60'
                }
              `}
            >
              <Icon className="w-[18px] h-[18px]" />
              {active && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brand-400" />
              )}
            </button>
          );
        })}
      </div>

      <div className="w-px h-6 bg-zinc-800 mx-1.5" />

      <div className="flex items-center gap-4 px-2 text-[11px] font-mono">
        <span className="text-zinc-500">
          <span className="text-zinc-600">WW/WL </span>
          <span className="text-zinc-300">{ww?.toFixed(0)}</span>
          <span className="text-zinc-700">/</span>
          <span className="text-zinc-300">{wc?.toFixed(0)}</span>
        </span>
        <span className="text-zinc-500">
          <span className="text-zinc-600">Z </span>
          <span className="text-zinc-300">{(zoom * 100).toFixed(0)}%</span>
        </span>
      </div>

      <div className="w-px h-6 bg-zinc-800 mx-1.5" />

      <button
        onClick={onReset}
        title="Reset view"
        className="p-2 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800/60 transition-all duration-200"
      >
        <RotateCcw className="w-[18px] h-[18px]" />
      </button>
    </div>
  );
}
