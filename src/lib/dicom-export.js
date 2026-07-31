import { saveAs } from 'file-saver';

export function downloadAnonymizedDicom(arrayBuffer, originalName) {
  const base = originalName.replace(/\.dcm$/i, '');
  const blob = new Blob([arrayBuffer], { type: 'application/dicom' });
  saveAs(blob, `${base}_anonymized.dcm`);
}

export function exportCurrentViewAsPng(canvas, originalName) {
  const base = originalName.replace(/\.dcm$/i, '');
  canvas.toBlob((blob) => {
    if (blob) {
      saveAs(blob, `${base}_anonymized.png`);
    }
  }, 'image/png');
}
