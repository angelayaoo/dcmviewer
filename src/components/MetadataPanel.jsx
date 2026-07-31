import { useState } from 'react';
import { ChevronDown, ChevronRight, Search, Hash } from 'lucide-react';

export default function MetadataPanel({ tags }) {
  const [expanded, setExpanded] = useState(true);
  const [filter, setFilter] = useState('');

  if (!tags || tags.length === 0) return null;

  const filtered = tags.filter(
    (t) =>
      t.id.toLowerCase().includes(filter.toLowerCase()) ||
      t.name.toLowerCase().includes(filter.toLowerCase()) ||
      t.value.toLowerCase().includes(filter.toLowerCase())
  );

  const phiGroup = (tagId) => {
    const group = tagId.substring(1, 5);
    return group === '0010' || group === '0008';
  };

  return (
    <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/60">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-900/60 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Hash className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-widest">
            DICOM Metadata
          </span>
          <span className="text-[10px] font-mono text-zinc-600 bg-zinc-900 px-1.5 py-0.5 rounded">
            {tags.length}
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-zinc-600" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        )}
      </button>

      {expanded && (
        <>
          <div className="px-4 pb-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
              <input
                type="text"
                placeholder="Filter tags..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                spellCheck={false}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 placeholder-zinc-600 font-mono focus:outline-none focus:border-brand-500/30 focus:ring-1 focus:ring-brand-500/20 transition-all"
              />
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            <table className="w-full text-[11px] tracking-tight">
              <thead className="sticky top-0 z-10 bg-zinc-900/95 backdrop-blur-sm">
                <tr className="text-left text-zinc-500 uppercase tracking-widest">
                  <th className="px-4 py-2 font-semibold w-[120px]">Tag</th>
                  <th className="px-4 py-2 font-semibold">Name</th>
                  <th className="px-4 py-2 font-semibold w-12">VR</th>
                  <th className="px-4 py-2 font-semibold">Value</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tag, i) => (
                  <tr
                    key={tag.id + i}
                    className="border-t border-zinc-900 hover:bg-brand-500/[0.03] transition-colors"
                  >
                    <td className="px-4 py-2 font-mono text-zinc-600 whitespace-nowrap">
                      {tag.id}
                    </td>
                    <td
                      className={`px-4 py-2 whitespace-nowrap uppercase tracking-wider ${
                        phiGroup(tag.id) ? 'text-amber-400/70' : 'text-zinc-400'
                      }`}
                    >
                      {tag.name}
                    </td>
                    <td className="px-4 py-2 font-mono text-zinc-700 text-xs">{tag.vr}</td>
                    <td
                      className="px-4 py-2 font-mono text-zinc-300 max-w-[200px] truncate"
                      title={tag.value}
                    >
                      {tag.value}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-zinc-700 font-mono text-xs">
                      No matching tags
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
