import { useState, useCallback } from 'react';
import { parseDicom } from '../lib/dicom-parser';
import { anonymizeDicom } from '../lib/dicom-anonymizer';

export function useDicomFile() {
  const [dicomData, setDicomData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [originalBuffer, setOriginalBuffer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadFile = useCallback(async (file) => {
    setLoading(true);
    setError(null);
    setDicomData(null);
    setFileName(file.name);
    setOriginalBuffer(null);

    try {
      const buffer = await file.arrayBuffer();
      setOriginalBuffer(buffer);
      const parsed = parseDicom(buffer);
      if (parsed.error) {
        setError(parsed.error);
        setLoading(false);
        return;
      }
      setDicomData(parsed);
    } catch (e) {
      setError(e.message || 'Failed to parse DICOM file');
    }
    setLoading(false);
  }, []);

  const getAnonymizedBuffer = useCallback(() => {
    if (!originalBuffer) return null;
    try {
      return anonymizeDicom(originalBuffer);
    } catch (e) {
      console.error('Anonymization failed:', e);
      return null;
    }
  }, [originalBuffer]);

  return {
    dicomData,
    fileName,
    originalBuffer,
    loading,
    error,
    loadFile,
    getAnonymizedBuffer,
  };
}
