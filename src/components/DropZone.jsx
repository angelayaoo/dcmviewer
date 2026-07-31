import { useCallback } from 'react';
import { Upload } from 'lucide-react';

export default function DropZone({ onFileSelect, disabled }) {
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file && file.name.toLowerCase().endsWith('.dcm')) {
        onFileSelect(file);
      }
    },
    [disabled, onFileSelect]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleChange = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className={`
        border-2 border-dashed rounded-2xl p-14 text-center cursor-pointer
        transition-all duration-300
        ${disabled
          ? 'border-zinc-800 bg-zinc-900/50 cursor-not-allowed opacity-60'
          : 'border-zinc-700 hover:border-brand-500/40 bg-zinc-900/40 hover:bg-zinc-900/70 hover:shadow-lg hover:shadow-brand-500/5'
        }
      `}
    >
      <input
        type="file"
        accept=".dcm"
        onChange={handleChange}
        className="hidden"
        id="dicom-file-input"
        disabled={disabled}
      />
      <label htmlFor="dicom-file-input" className="cursor-pointer flex flex-col items-center gap-4">
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800">
          <Upload className="w-8 h-8 text-zinc-600" />
        </div>
        <div>
          <p className="text-zinc-300 font-semibold text-base tracking-tight">
            Drop a DICOM file here
          </p>
          <p className="text-zinc-600 text-xs mt-1.5 uppercase tracking-wider">
            or click to browse &mdash; .dcm files only
          </p>
        </div>
      </label>
    </div>
  );
}
