import { useState } from 'react';
import { ShieldCheck, Download, FileImage, EyeOff } from 'lucide-react';
import { downloadAnonymizedDicom, exportCurrentViewAsPng } from '../lib/dicom-export';

const PHI_FIELDS = [
  'Patient Name',
  'Patient ID',
  'Patient Birth Date',
  'Patient Address',
  'Patient Telephone',
  'Referring Physician',
  'Institution Name',
  'Station Name',
  'All Private Tags',
];

export default function AnonymizePanel({ getAnonymizedBuffer, fileName, canvasRef }) {
  const [anonymizing, setAnonymizing] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  const handleAnonymizeDcm = async () => {
    setAnonymizing(true);
    setResultMsg('');
    try {
      const buffer = getAnonymizedBuffer();
      if (!buffer) {
        setResultMsg('Anonymization failed');
        return;
      }
      downloadAnonymizedDicom(buffer, fileName);
      setResultMsg('Anonymized DICOM downloaded');
    } catch (e) {
      setResultMsg('Export failed: ' + e.message);
    }
    setAnonymizing(false);
  };

  const handleExportPng = () => {
    if (!canvasRef?.current) return;
    setResultMsg('PNG exported');
    exportCurrentViewAsPng(canvasRef.current, fileName);
  };

  return (
    <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/60">
      <div className="px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-semibold text-zinc-300 uppercase tracking-widest">
            Anonymize & Export
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
          <EyeOff className="w-3.5 h-3.5 text-amber-400/70 mt-0.5 shrink-0" />
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold text-amber-400/80 uppercase tracking-wider">
              PHI fields stripped on export
            </p>
            <div className="flex flex-wrap gap-x-2.5 gap-y-0.5">
              {PHI_FIELDS.map((f) => (
                <span
                  key={f}
                  className="text-[10px] font-mono text-zinc-600 whitespace-nowrap"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={handleAnonymizeDcm}
            disabled={anonymizing}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-brand-500 text-zinc-900 rounded-xl hover:bg-brand-400 active:scale-[0.98] transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-brand-500/10"
          >
            {anonymizing ? (
              <>
                <div className="w-4 h-4 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin" />
                Anonymizing...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Anonymize DICOM
              </>
            )}
          </button>

          <button
            onClick={handleExportPng}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-xl hover:text-zinc-200 hover:border-zinc-700 active:scale-[0.98] transition-all duration-150"
          >
            <FileImage className="w-4 h-4" />
            Export PNG
          </button>
        </div>

        {resultMsg && (
          <p className="text-[11px] font-mono text-brand-400 text-center animate-in fade-in">
            {resultMsg}
          </p>
        )}
      </div>
    </div>
  );
}
