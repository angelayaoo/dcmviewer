import { useRef, useCallback, useMemo } from 'react';
import { Activity, FolderOpen, FileType, Hash, Calendar } from 'lucide-react';
import DropZone from './components/DropZone';
import Viewer from './components/Viewer';
import ViewerToolbar from './components/ViewerToolbar';
import MetadataPanel from './components/MetadataPanel';
import AnonymizePanel from './components/AnonymizePanel';
import LocalIndicator from './components/LocalIndicator';
import { useDicomFile } from './hooks/useDicomFile';
import { useViewer } from './hooks/useViewer';

function getTag(tags, name) {
  return tags?.find((t) => t.name === name)?.value || '';
}

export default function App() {
  const canvasRef = useRef(null);
  const { dicomData, fileName, loading, error, loadFile, getAnonymizedBuffer } = useDicomFile();
  const {
    tool,
    setTool,
    wc,
    ww,
    zoom,
    resetView,
    viewerState,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
  } = useViewer(dicomData?.meta);

  const handleFileSelect = useCallback((file) => loadFile(file), [loadFile]);

  const handlers = { handleMouseDown, handleMouseMove, handleMouseUp, handleWheel };

  const fileMeta = useMemo(() => {
    if (!dicomData?.tags) return null;
    return {
      patientName: getTag(dicomData.tags, 'Patient Name'),
      patientId: getTag(dicomData.tags, 'Patient ID'),
      modality: getTag(dicomData.tags, 'Modality'),
      studyDate: getTag(dicomData.tags, 'Study Date'),
      institution: getTag(dicomData.tags, 'Institution Name'),
      studyDesc: getTag(dicomData.tags, 'Study Description'),
    };
  }, [dicomData]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-base font-semibold text-zinc-100 tracking-tight">
              DCM<span className="text-brand-400">Viewer</span>
            </h1>

            {fileMeta && (
              <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-400 text-[11px] font-semibold uppercase tracking-widest border border-brand-500/20">
                  <Activity className="w-3 h-3" />
                  {fileMeta.modality || '--'}
                </span>

                <div className="flex items-center gap-3 text-[11px] text-zinc-500 tracking-tight">
                  {fileMeta.patientName && (
                    <span className="text-zinc-400 font-medium truncate max-w-[160px]">
                      {fileMeta.patientName}
                    </span>
                  )}
                  {fileMeta.patientId && (
                    <span className="flex items-center gap-1">
                      <Hash className="w-3 h-3" />
                      <span className="font-mono text-zinc-500">{fileMeta.patientId}</span>
                    </span>
                  )}
                  {fileMeta.studyDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {fileMeta.studyDate}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <LocalIndicator />
            {dicomData && (
              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-all duration-150"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                Open
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto px-6 py-6 max-w-[1440px]">
        {!dicomData && (
          <div className="max-w-2xl mx-auto space-y-3">
            <DropZone onFileSelect={handleFileSelect} disabled={loading} />
            {loading && (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-zinc-500 tracking-tight uppercase tracking-wider">
                <div className="w-4 h-4 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
                Parsing DICOM file...
              </div>
            )}
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center font-medium tracking-tight">
                {error}
              </div>
            )}
          </div>
        )}

        {dicomData && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6">
            <div className="space-y-3 min-w-0">
              <ViewerToolbar
                activeTool={tool}
                onToolChange={setTool}
                onReset={resetView}
                wc={wc}
                ww={ww}
                zoom={zoom}
              />

              <Viewer
                meta={dicomData.meta}
                pixelData={dicomData.pixelData}
                viewerState={viewerState}
                handlers={handlers}
                canvasRef={canvasRef}
                fileMeta={fileMeta}
                fileName={fileName}
              />
            </div>

            <aside className="space-y-4 min-w-0">
              <AnonymizePanel
                getAnonymizedBuffer={getAnonymizedBuffer}
                fileName={fileName}
                canvasRef={canvasRef}
              />
              <MetadataPanel tags={dicomData.tags} />
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
