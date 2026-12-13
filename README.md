# Ultra Lyrics Studio

A premium lyrics-video creation and editing workspace.

## Current milestone: v0.1.0

This first frontend foundation includes:
- React + TypeScript + Vite
- Dark multi-panel editor workspace
- Image, video, audio, SRT/LRC/TXT and custom-font upload controls
- Asset listing and removal
- Lyrics text editor and basic subtitle-file import
- Local media preview
- Basic typography controls
- Timeline layout foundation
- Export profile controls for resolution, FPS and bitrate

> Important: video rendering/export, real timeline editing, template execution, advanced effects, accurate subtitle timing and 4K encoding are not implemented yet. Custom font files can be uploaded into the asset list, but font activation is a later step.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Planned architecture

The frontend will evolve into a timeline-based editor with a versioned project/template schema and a dedicated rendering pipeline. Browser preview and final export will be treated as separate systems so that high-quality 1080p/4K rendering can be engineered without compromising output quality.

## License

All rights reserved until a project license is selected.