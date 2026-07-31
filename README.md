# DCM Viewer

Browser-based DICOM viewer and anonymizer. All processing runs client-side.

## Features

- Drag-and-drop `.dcm` file upload
- Canvas-based 2D viewer with window/level, zoom, pan, and pixel distance measurement
- HUD overlay displaying patient name, modality, WW/WL, zoom, and instance number
- Searchable DICOM metadata table with PHI field highlighting
- One-click anonymize — strips PHI from DICOM binary and downloads clean `.dcm`
- PNG export of current viewport
- Auto-windowing from pixel intensity range

## Stack

React 18, Vite, Tailwind CSS, dicom-parser, Lucide Icons, Inter + JetBrains Mono

## Usage

```bash
npm install
npm run dev
```

Open http://localhost:5173 and drop a `.dcm` file.

## Privacy

Parsing, rendering, and anonymization occur entirely in the browser. No file data is transmitted to any server. The anonymizer overwrites Group 0010 patient demographics, referring physician, institution, and all private tags before local download.

## License

MIT
