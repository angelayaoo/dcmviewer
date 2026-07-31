# DCM Viewer

A fast, zero-dependency, browser-based DICOM image viewer and privacy-first metadata anonymizer. All processing runs 100% client-side — files never leave your machine.

## Features

- **Drag-and-drop .dcm upload** — no server, no API calls, files parsed in-memory via ArrayBuffer
- **Canvas-based 2D viewer** — high-performance rendering with interactive tools
  - Window / Level (brightness/contrast via click-and-drag)
  - Zoom (scroll wheel)
  - Pan (click-and-drag)
  - Pixel distance measurement (px + mm overlay)
- **HUD overlay** — PACS-style corner text (patient name, modality, WW/WL, zoom %, instance number)
- **Metadata inspector** — searchable DICOM tag table with PHI field highlighting
- **One-click anonymize & export** — strips PHI tags from DICOM binary and downloads a clean `.dcm` file, or exports the current viewport as PNG
- **Auto-windowing** — computes sensible Window Center / Width defaults from actual pixel intensity range

## Tech Stack

| | |
|---|---|
| **Framework** | React 18 + Vite |
| **Styling** | Tailwind CSS (zinc palette, glassmorphic surfaces) |
| **DICOM parsing** | dicom-parser |
| **Fonts** | Inter (UI) + JetBrains Mono (data / tags) |
| **Icons** | Lucide React |

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173, drop a `.dcm` file, and start viewing.

## Building for Production

```bash
npm run build
npm run preview
```

## Privacy

All DICOM parsing, rendering, and anonymization happens entirely in the browser. No file data is ever transmitted to any server. The anonymizer overwrites sensitive PHI fields (Group 0010 patient demographics, referring physician, institution, and all private tags) with spaces before triggering a local download.

## License

MIT
