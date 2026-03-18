# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (Vite HMR)
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run lint       # ESLint with zero max warnings (--max-warnings 0)
```

## Environment Setup

Copy `.env.example` to `.env` and fill in:
- `VITE_GEMINI_API_KEY` — Google Gemini API key
- `VITE_APP_SECRET` — Random secret for AES encryption of stored keys/auth

## Architecture Overview

**Stack**: React 18 + Vite + Tailwind CSS 4, no backend (except a Cloudflare Worker for GitHub OAuth).

### State & Persistence
- All app state lives in `App.jsx` via `useState` — no Redux/Context
- **IndexedDB** (`src/server/content-service.js`): stores documents and templates (DB v3, stores: `documents`, `templates`)
- **localStorage**: encrypted user auth profile and API keys (AES via `src/utils/encryption.js` using `VITE_APP_SECRET`)

### Content Modes & Views
Three distinct creation modes, each with its own generation method and renderer:

| Mode | Generator | Renderer | Output |
|------|-----------|----------|--------|
| Presentation | `generatePresentationContent()` | `Slide.jsx` (per slide) | Slide deck with 6 layout types |
| Document | `generateDocumentContent()` | Plain text/markdown | Raw narrative text |
| Web Presentation | `generateWebPresentation()` | `CanvasRenderer.jsx` | Scrollable single-page with framer-motion animations |

### AI Content Generation (`src/server/gemini-client.js`)
- Primary model: `gemini-2.5-flash` (v1 endpoint); falls back to `gemini-2.5-flash-lite` on 503
- All modes return strict JSON (except `generateDocumentContent` which returns plain text)
- JSON responses are cleaned of markdown fences before `JSON.parse()`

### Slide Layout System (`src/components/Slide.jsx`)
Six layout types with distinct rendering logic: `intro`, `bullets`, `comparison`, `quote`, `cta`, `website`. Each maps to a different content shape in the generated JSON.

### Branding (`src/templates/brand-engine.js` + `src/styles/brand-tokens.json`)
`BrandEngine` injects colors, fonts, and spacing from `brand-tokens.json` into slides. Modify tokens to restyle the entire app without touching components.

### Export Pipeline
| Format | Implementation |
|--------|---------------|
| PDF | html2canvas → jsPDF (`src/utils/export-service.js`) |
| PPTX | pptxgenjs — all 6 layout types supported, including **bold** markdown (`src/utils/pptx-exporter.js`) |
| Web publish | Uploads to tmpfiles.org → file.io → transfer.sh with 30s timeout per provider (`src/utils/publish-service.js`) |

### Styling Architecture
- **Tailwind CSS 4** (via `@import "tailwindcss"`) handles layout and utility classes in JSX
- **Component CSS files** in `src/styles/` (`Slide.css`, `Editor.css`, `Sidebar.css`, etc.) handle complex component-specific styles that would be verbose in Tailwind
- CSS custom properties (`--primary-color`, `--surface-color`, etc.) are defined in `src/styles/index.css` and overridden by `BrandEngine` at runtime

### Authentication (`src/utils/auth-service.js`)
GitHub OAuth flow: client → GitHub → redirect with code → Cloudflare Worker (`cloudflare-worker.js`) exchanges code for token and returns user profile → encrypted into localStorage.
