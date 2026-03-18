# Canvas Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the orphaned Canvas web-presentation feature into a fully functional, premium interactive renderer — while fixing all critical bugs and reducing the ~1MB initial bundle.

**Architecture:** Gemini generates a structured JSON "Web Narrative"; a new `CanvasRenderer.jsx` dispatches on `section.type` to render four distinct section layouts with Framer Motion animations. Canvas is lazy-loaded and integrated into `App.jsx` as a first-class view triggered by the existing "Website" layout dropdown.

**Tech Stack:** React 18, Framer Motion (to install), Tailwind CSS v4, Vite 5 (ESM), Google Gemini API (`gemini-2.5-flash`), IndexedDB (content-service), Lucide React icons.

---

## File Map

| Action | File |
|--------|------|
| **Install** | `framer-motion` via npm |
| **Create** | `src/utils/markdown-parser.jsx` |
| **Create** | `src/constants/design-tokens.js` |
| **Create** | `eslint.config.js` |
| **Rewrite** | `src/components/CanvasRenderer.jsx` |
| **Modify** | `src/server/gemini-client.js` — `generateWebPresentation()` method only |
| **Modify** | `src/App.jsx` — 6 targeted edits (import, state, useMemo, handleGenerate branch, sidebar item, content area restructure) |
| **Modify** | `src/components/Slide.jsx` — remove local `renderMarkdown`, import from util |
| **Modify** | `src/components/PPTXPreview.jsx` — fix hooks order, add `group` class |
| **Modify** | `src/server/content-service.js` — extract `_withStore` async helper |
| **Modify** | `src/templates/brand-engine.js` — remove dead `getLayoutStyles()` method |
| **Modify** | `src/utils/export-service.js` — static → dynamic imports |
| **Modify** | `src/utils/pptx-exporter.js` — static → dynamic import |
| **Modify** | `vite.config.js` — `@` alias, `manualChunks`, `sourcemap` |
| **Modify** | `index.html` — add font preload/preconnect |
| **Modify** | `src/styles/App.css` — remove duplicate `@keyframes fadeIn` |
| **Modify** | `src/styles/Settings.css` — remove duplicate `@keyframes fadeIn`, fix JetBrains Mono |
| **Modify** | `src/styles/Slide.css` — remove blocking `@import` (moved to `index.html`) |

---

## Task 1: Install framer-motion

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/package.json` (via npm)

- [ ] **Step 1: Install the missing dependency**

```bash
cd c:/Users/berol/Projekte/Visualize
npm install framer-motion
```

Expected output: `added 1 package` (or similar). Verify `framer-motion` appears in `package.json` dependencies.

- [ ] **Step 2: Verify dev server still starts**

```bash
npm run dev
```

Expected: Dev server starts on localhost without module resolution errors. If `CanvasRenderer.jsx` import was crashing the build, this confirms it's fixed. Ctrl+C to stop.

- [ ] **Step 3: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add package.json package-lock.json
git commit -m "fix: install missing framer-motion dependency"
```

---

## Task 2: Create shared renderMarkdown util + update Slide.jsx

**Files:**
- Create: `c:/Users/berol/Projekte/Visualize/src/utils/markdown-parser.jsx`
- Modify: `c:/Users/berol/Projekte/Visualize/src/components/Slide.jsx`

> **Important:** `pptx-exporter.js` has its own `parseMarkdown` that returns pptxgenjs text-run objects (not JSX). That function is intentionally NOT touched here — incompatible return types.

- [ ] **Step 1: Create `src/utils/markdown-parser.jsx`**

```jsx
/**
 * Renders **bold** markdown syntax as React <strong> elements.
 * For use in JSX components only — NOT compatible with pptx-exporter's parseMarkdown.
 */
export function renderMarkdown(text) {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} style={{ color: 'inherit', fontWeight: 'bold' }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}
```

- [ ] **Step 2: Update `src/components/Slide.jsx` — remove local function, add import**

At the top of `Slide.jsx` (after line 1, `import * as Icons from 'lucide-react';`), add:
```jsx
import { renderMarkdown } from '../utils/markdown-parser';
```

Then delete lines 6–15 (the local `renderMarkdown` function definition):
```jsx
// DELETE THIS ENTIRE BLOCK:
const renderMarkdown = (text) => {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ color: 'inherit', fontWeight: 'bold' }}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};
```

The `renderMarkdown` call signature is identical — no other changes needed in `Slide.jsx`.

- [ ] **Step 3: Verify app still renders slides correctly**

Run `npm run dev`, open the app, generate a presentation with `**bold**` text in a slide. Confirm bold rendering still works.

- [ ] **Step 4: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/utils/markdown-parser.jsx src/components/Slide.jsx
git commit -m "refactor: extract shared renderMarkdown util from Slide.jsx"
```

---

## Task 3: Upgrade Gemini canvas prompt + add fallback model

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/src/server/gemini-client.js` — `generateWebPresentation` method only (lines 91–138)

- [ ] **Step 1: Replace `generateWebPresentation` with the upgraded version**

> **Note:** The plan uses `this.model` and `this.fallbackModel` which are already initialized in the `GeminiService` constructor (lines 11–12 of the current file: `gemini-2.5-flash` and `gemini-2.5-flash-lite`). No constructor changes needed.

Replace the entire `generateWebPresentation` method (lines 91–138) with:

```js
async generateWebPresentation(prompt, brandContext = '') {
  const fullPrompt = `
    You are a World-Class Interactive Designer and Web Narrative Architect.
    Your mission: Transform the user's goal into a premium, single-page interactive web experience — think Stripe, Linear, or Vercel landing pages.

    User Goal: ${prompt}
    Branding Context: ${brandContext}

    RULES:
    1. STRUCTURE: Generate exactly 5-7 sections. Narrative arc: Hook → Context → Key Insight → Evidence → Call to Action
    2. VARIETY: Use ALL four section types. NEVER repeat the same type consecutively.
    3. TONE: Minimalist, punchy. Power verbs. Zero corporate jargon. body = 1-2 sentences max.
    4. HERO: style must be "glassmorphism", "gradient", or "dark". Pick based on brand/mood.
    5. EFFECTS: scroll-reveal for content sections; float for quotes/hero; pulse for stats/CTA

    SECTION TYPE RULES:
    - "content-grid": Showcase 4 features/benefits. items = exactly 4 strings. Add "icon" field per item (Lucide icon name e.g. "Zap", "Shield", "Star", "Globe").
    - "feature-reveal": Step-by-step sequential reveal. items = 3-5 numbered insights. No chartData.
    - "interactive-chart": Data/metrics visualization. MUST include "chartData": { "labels": [...], "values": [...] }. items = 3 short insight bullets.
    - "visual-quote": Single full-width impactful statement. body = the quote text. No items, no chartData.

    RETURN FORMAT (strict JSON only — no markdown fences, no explanatory text):
    {
      "hero": {
        "title": "Max 8 words",
        "subtitle": "One compelling hook sentence",
        "style": "glassmorphism | gradient | dark"
      },
      "sections": [
        {
          "id": "section-1",
          "type": "content-grid | feature-reveal | interactive-chart | visual-quote",
          "headline": "Max 6 words",
          "body": "1-2 sentences",
          "items": ["item1", "item2"],
          "visualEffect": "scroll-reveal | float | pulse",
          "chartData": { "labels": ["A", "B", "C"], "values": [40, 75, 90] },
          "icon": "LucideIconName"
        }
      ],
      "conclusion": {
        "title": "Compelling CTA headline",
        "linkText": "Action text"
      }
    }

    Important: chartData is ONLY required for "interactive-chart" sections. Omit it for all other types.
  `;

  try {
    let result;
    try {
      result = await this.model.generateContent(fullPrompt);
    } catch (primaryError) {
      if (primaryError.message?.includes('503') || primaryError.message?.includes('high demand')) {
        console.warn("Primary model busy, falling back to Flash-Lite for Canvas...");
        result = await this.fallbackModel.generateContent(fullPrompt);
      } else {
        throw primaryError;
      }
    }
    const responseText = result.response.text();
    const cleaned = responseText.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Gemini Canvas Error:", error);
    throw new Error(`Canvas generation failed: ${error.message}`);
  }
}
```

- [ ] **Step 2: Verify the file parses without syntax errors**

```bash
cd c:/Users/berol/Projekte/Visualize
node --input-type=module < src/server/gemini-client.js 2>&1 | head -5
```

Expected: No output or only a brief import-related message (the file uses ES modules — no syntax errors means success).

- [ ] **Step 3: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/server/gemini-client.js
git commit -m "feat: upgrade Canvas generation prompt to 9/10 quality with fallback model"
```

---

## Task 4: Rebuild CanvasRenderer.jsx

**Files:**
- Rewrite: `c:/Users/berol/Projekte/Visualize/src/components/CanvasRenderer.jsx`

- [ ] **Step 1: Fully replace `CanvasRenderer.jsx` with the new implementation**

```jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { renderMarkdown } from '../utils/markdown-parser';

// ─── Animation Variants ──────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const slideLeft = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getHeroClasses(style) {
  switch (style) {
    case 'glassmorphism':
      return 'bg-zinc-950 backdrop-blur-xl';
    case 'gradient':
      return 'bg-gradient-to-br from-indigo-950 via-zinc-900 to-zinc-950';
    case 'dark':
    default:
      return 'bg-zinc-950';
  }
}

function getHeroOverlay(style) {
  if (style === 'glassmorphism') {
    return (
      <div className="absolute inset-0 bg-white/5 border border-white/10 rounded-none pointer-events-none" />
    );
  }
  if (style === 'gradient') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10 pointer-events-none" />
    );
  }
  return null;
}

function getDynamicIcon(name) {
  if (!name) return null;
  const key = name.charAt(0).toUpperCase() + name.slice(1);
  const Icon = LucideIcons[key];
  return Icon ? <Icon size={24} className="text-indigo-400" /> : null;
}

function getSectionMotionProps(visualEffect) {
  switch (visualEffect) {
    case 'float':
      return {
        animate: { y: [0, -10, 0] },
        transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'pulse':
      return {
        animate: { scale: [1, 1.015, 1] },
        transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'scroll-reveal':
    default:
      return {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '-80px' },
        variants: fadeUp,
      };
  }
}

// ─── Section Type Renderers ───────────────────────────────────────────────────

function ContentGrid({ section }) {
  const motionProps = getSectionMotionProps(section.visualEffect);
  return (
    <motion.section className="py-20 px-8 max-w-6xl mx-auto" {...motionProps}>
      <h2 className="text-3xl font-semibold text-purple-500 mb-4 tracking-tight">
        {renderMarkdown(section.headline)}
      </h2>
      <p className="text-zinc-400 text-lg mb-12 max-w-2xl">
        {renderMarkdown(section.body)}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {(section.items || []).map((item, i) => (
          <motion.div
            key={i}
            variants={fadeUp}
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px -5px rgba(99,102,241,0.25)' }}
            className="p-6 bg-zinc-900/60 border border-zinc-800 rounded-2xl hover:border-indigo-500/40 transition-colors cursor-default"
          >
            <div className="mb-4 p-2 bg-indigo-500/10 rounded-lg w-fit">
              {getDynamicIcon(section.icon) || <LucideIcons.Zap size={20} className="text-indigo-400" />}
            </div>
            <p className="text-zinc-200 text-sm leading-relaxed">{renderMarkdown(item)}</p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

function FeatureReveal({ section }) {
  return (
    <section className="py-20 px-8 max-w-6xl mx-auto">
      <motion.h2
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="text-3xl font-semibold text-purple-500 mb-4 tracking-tight"
      >
        {renderMarkdown(section.headline)}
      </motion.h2>
      <motion.p
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="text-zinc-400 text-lg mb-12 max-w-2xl"
      >
        {renderMarkdown(section.body)}
      </motion.p>
      <motion.ul
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={stagger}
        className="space-y-4"
      >
        {(section.items || []).map((item, i) => (
          <motion.li
            key={i}
            variants={slideLeft}
            className="flex items-start gap-5 p-5 bg-zinc-900/40 border border-zinc-800/60 rounded-xl hover:border-indigo-500/30 transition-colors"
          >
            <span className="text-2xl font-bold text-indigo-500/60 shrink-0 w-8 text-right">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="text-zinc-200 leading-relaxed">{renderMarkdown(item)}</p>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}

function InteractiveChart({ section }) {
  const { labels = [], values = [] } = section.chartData || {};
  const max = Math.max(...values, 1);

  return (
    <section className="py-20 px-8 max-w-6xl mx-auto">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
      >
        <h2 className="text-3xl font-semibold text-purple-500 mb-4 tracking-tight">
          {renderMarkdown(section.headline)}
        </h2>
        <p className="text-zinc-400 text-lg mb-12 max-w-2xl">
          {renderMarkdown(section.body)}
        </p>

        {/* Bar Chart */}
        <div className="p-8 bg-zinc-900/60 border border-zinc-800 rounded-2xl mb-10">
          <div className="flex items-end gap-4 h-52">
            {labels.map((label, i) => {
              const heightPct = values[i] ? (values[i] / max) * 100 : 0;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs text-zinc-500 font-mono">{values[i]}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${heightPct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                    className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-lg min-h-[4px]"
                    style={{ minHeight: '4px' }}
                  />
                  <span className="text-xs text-zinc-500 text-center truncate w-full text-center">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Insight bullets */}
        {section.items && (
          <ul className="space-y-3">
            {section.items.map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-zinc-300 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                {renderMarkdown(item)}
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </section>
  );
}

function VisualQuote({ section }) {
  const motionProps = getSectionMotionProps(section.visualEffect);
  return (
    <motion.section
      className="py-24 px-8"
      {...motionProps}
    >
      <div className="max-w-4xl mx-auto text-center">
        <LucideIcons.Quote
          size={56}
          className="mx-auto mb-8 text-indigo-500/30"
        />
        <p className="text-3xl md:text-4xl font-light italic leading-relaxed bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-white to-purple-300">
          {renderMarkdown(section.body)}
        </p>
        {section.headline && (
          <p className="mt-8 text-sm text-zinc-500 uppercase tracking-widest">
            {section.headline}
          </p>
        )}
      </div>
    </motion.section>
  );
}

// ─── Section Dispatcher ───────────────────────────────────────────────────────

function Section({ section }) {
  switch (section.type) {
    case 'content-grid':
      return <ContentGrid section={section} />;
    case 'feature-reveal':
      return <FeatureReveal section={section} />;
    case 'interactive-chart':
      return <InteractiveChart section={section} />;
    case 'visual-quote':
      return <VisualQuote section={section} />;
    default:
      return <ContentGrid section={section} />;
  }
}

// ─── Main Component ───────────────────────────────────────────────────────────

const CanvasRenderer = ({ data }) => {
  if (!data || !data.hero) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950 text-zinc-500">
        <p>No canvas data available.</p>
      </div>
    );
  }

  const heroStyle = data.hero.style || 'dark';

  return (
    <div className="min-h-screen bg-zinc-950 text-purple-500 selection:bg-indigo-500/30">

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className={`relative min-h-[88vh] flex flex-col items-center justify-center overflow-hidden ${getHeroClasses(heroStyle)}`}>
        {getHeroOverlay(heroStyle)}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative z-10 text-center max-w-5xl px-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8">
            <LucideIcons.Sparkles size={12} />
            AI-Crafted Vision
          </div>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400 mb-8 leading-[1.05]">
            {data.hero.title}
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-12">
            {data.hero.subtitle}
          </p>
          <button
            onClick={() => document.getElementById('canvas-sections')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-8 py-4 bg-white text-black rounded-full font-bold hover:scale-105 transition-transform flex items-center gap-3 mx-auto"
          >
            Explore
            <LucideIcons.ArrowRight size={20} />
          </button>
        </motion.div>

        {/* Subtle scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="absolute bottom-8 text-zinc-600"
        >
          <LucideIcons.ChevronDown size={24} />
        </motion.div>
      </section>

      {/* ── Sections ─────────────────────────────────────────────── */}
      <div id="canvas-sections" className="divide-y divide-zinc-800/40">
        <AnimatePresence>
          {data.sections.map((section) => (
            <Section key={section.id} section={section} />
          ))}
        </AnimatePresence>
      </div>

      {/* ── Conclusion ───────────────────────────────────────────── */}
      {data.conclusion && (
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="py-32 bg-gradient-to-b from-zinc-950 to-black border-t border-zinc-800/50"
        >
          <div className="max-w-4xl mx-auto text-center px-8">
            <h2 className="text-4xl md:text-5xl font-bold mb-10 text-purple-500">
              {data.conclusion.title}
            </h2>
            <button className="px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-purple-500 rounded-full font-bold shadow-2xl shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95 text-lg">
              {data.conclusion.linkText}
            </button>
          </div>
        </motion.section>
      )}

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="py-12 border-t border-zinc-900 text-center text-zinc-600 text-xs tracking-widest uppercase">
        Visualize Canvas &copy; {new Date().getFullYear()} — Crafted by Antigravity
      </footer>
    </div>
  );
};

export default CanvasRenderer;
```

- [ ] **Step 2: Verify no import errors in the dev server**

```bash
npm run dev
```

Expected: No console errors about `framer-motion` or `markdown-parser`. Ctrl+C to stop.

- [ ] **Step 3: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/components/CanvasRenderer.jsx
git commit -m "feat: rebuild CanvasRenderer with type-dispatched sections, framer-motion animations, and hero style support"
```

---

## Task 5: Wire Canvas into App.jsx

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/src/App.jsx`

There are 6 targeted edits. Make them in order to avoid line-number drift.

- [ ] **Step 1: Update the React import to include `lazy`, `Suspense`, `useMemo` (line 1)**

Replace:
```js
import React, { useState, useEffect } from 'react';
```
With:
```js
import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
```

- [ ] **Step 2: Add lazy import for CanvasRenderer (after line 51, after `publishService` import)**

After:
```js
import { publishService } from './utils/publish-service';
```
Add:
```js
const CanvasRenderer = lazy(() => import('./components/CanvasRenderer'));
```

- [ ] **Step 3: Add `canvasData` state (after line 264, after `isPublishing` state)**

After:
```js
const [isPublishing, setIsPublishing] = useState(false);
```
Add:
```js
const [canvasData, setCanvasData] = useState(null);
```

- [ ] **Step 4: Wrap `brandEngine` in `useMemo` (replace line 302)**

Replace:
```js
const brandEngine = new BrandEngine(brandTokens);
```
With:
```js
const brandEngine = useMemo(() => new BrandEngine(brandTokens), [brandTokens]);
```

- [ ] **Step 5: Add Canvas generation branch in `handleGenerate` (after line 317, after the `if (!apiKey)` block)**

After:
```js
      if (!apiKey) {
        setIsSettingsOpen(true);
        setIsGenerating(false);
        return;
      }
```
Add (before the `const gemini = new GeminiService(apiKey);` line):
```js
      // ── Canvas / Website mode ─────────────────────────────────
      if (layout === 'Website') {
        try {
          const gemini = new GeminiService(apiKey);
          const data = await gemini.generateWebPresentation(prompt, JSON.stringify(brandTokens));
          setCanvasData(data);
          setActiveView('canvas');
          setToast({ message: 'Canvas generated!', type: 'success' });
        } catch (err) {
          console.error('Canvas generation failed:', err);
          setToast({ message: err.message || 'Canvas generation failed. Check your API key.', type: 'error' });
        } finally {
          setIsGenerating(false);
          setLayout('Presentation'); // Reset to prevent Website mode being sticky
        }
        return;
      }
```

- [ ] **Step 6: Add Canvas sidebar item (after line 499, inside the Workspace section)**

After the Showreel `SidebarItem` closing `/>` (line 499):
```jsx
            />
```
Add before the closing `</div>` of the Workspace section (line 500):
```jsx
            <SidebarItem
              icon={Globe}
              label="Canvas"
              badge="NEW"
              active={activeView === 'canvas'}
              onClick={() => setActiveView('canvas')}
            />
```

- [ ] **Step 7: Restructure content area to support full-bleed Canvas view (lines 595–1169)**

The current structure (lines 595–1169):
```jsx
        <div className="flex-1 overflow-y-auto z-10 scroll-smooth">
          <div className="max-w-4xl mx-auto px-8 pt-12 pb-24 flex flex-col h-full">
            {/* all views */}
          </div>
        </div>
```

Replace with:
```jsx
        <div className="flex-1 overflow-y-auto z-10 scroll-smooth">
          {activeView === 'canvas' ? (
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-screen bg-zinc-950 text-zinc-500">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm">Loading Canvas...</span>
                </div>
              </div>
            }>
              {canvasData ? (
                <CanvasRenderer data={canvasData} />
              ) : (
                <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-zinc-500">
                  <Globe className="w-16 h-16 opacity-20" />
                  <p className="text-lg">Select <span className="text-purple-500 font-medium">Website</span> layout, then Generate.</p>
                </div>
              )}
            </Suspense>
          ) : (
            <div className="max-w-4xl mx-auto px-8 pt-12 pb-24 flex flex-col h-full">
              {/* ALL EXISTING VIEW BLOCKS UNCHANGED — dashboard, documents, presentations, history, templates, support, privacy, terms */}
            </div>
          )}
        </div>
```

In practice this means:
1. After `<div className="flex-1 overflow-y-auto z-10 scroll-smooth">` (line 595), add the canvas conditional + Suspense block
2. Wrap `<div className="max-w-4xl...">` (line 596) and its closing `</div>` (line 1168) in the `: (` else branch
3. Close the ternary with `)}` after line 1168's `</div>`

- [ ] **Step 8: Verify Canvas view renders**

```bash
npm run dev
```

1. Open app, select "Website" layout from the dropdown
2. Enter a prompt (e.g. "Show me the benefits of solar energy")
3. Click Generate
4. Expected: Canvas view renders with hero, sections, conclusion
5. Also verify: clicking "Canvas" in sidebar shows the empty state if not generated yet
6. Verify: other views (Dashboard, Library, etc.) still work normally

- [ ] **Step 9: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/App.jsx
git commit -m "feat: wire Canvas into App — lazy-load, Website layout trigger, full-bleed view, sidebar item"
```

---

## Task 6: Fix PPTXPreview.jsx bugs

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/src/components/PPTXPreview.jsx`

- [ ] **Step 1: Fix hooks violation — move `if (!url) return null` to after hooks**

The current file structure (lines 4–8):
```jsx
const PPTXPreview = ({ url, provider = 'google', className = '' }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  if (!url) return null;  // ← BEFORE useMemo — HOOKS VIOLATION
```

Replace the entire component opening through the useMemo call to:
```jsx
const PPTXPreview = ({ url, provider = 'google', className = '' }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const viewerUrl = useMemo(() => {
    if (!url) return null;
    return provider === 'microsoft'
      ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`
      : `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  }, [provider, url]);

  useEffect(() => {
    setLoading(true);
    setError(false);
  }, [viewerUrl]);

  // Safe early return — all hooks have been called above
  if (!url) return null;
```

Then delete the old `useMemo` block (lines 10–15) and the old `useEffect` block (lines 17–21) since they're now replaced.

- [ ] **Step 2: Add `group` class to wrapper div so floating toolbar is visible on hover (line 24)**

Replace:
```jsx
    <div className={`w-full h-full relative ${className}`}>
```
With:
```jsx
    <div className={`w-full h-full relative group ${className}`}>
```

- [ ] **Step 3: Verify no React hooks error in console**

```bash
npm run dev
```

Open the app, generate a presentation (non-Website mode). Check browser console for React hooks warnings. Expected: no warnings about hooks order.

- [ ] **Step 4: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/components/PPTXPreview.jsx
git commit -m "fix: resolve React hooks violation in PPTXPreview and show floating toolbar on hover"
```

---

## Task 7: Refactor content-service.js

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/src/server/content-service.js`

- [ ] **Step 1: Replace the entire file with the refactored version using `_withStore`**

```js
const DB_NAME = 'VisualizeDB';
const DB_VERSION = 3;
const STORE_NAME = 'documents';
const TEMPLATE_STORE = 'templates';

/**
 * Service to handle persistence of generated documents using IndexedDB.
 */
export const contentService = {
  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(TEMPLATE_STORE)) {
          db.createObjectStore(TEMPLATE_STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async _withStore(storeName, mode, fn) {
    const db = await this.init();
    return fn(db.transaction([storeName], mode).objectStore(storeName));
  },

  saveDocument(doc) {
    const record = { ...doc, id: doc.id || Date.now().toString(), timestamp: Date.now() };
    return this._withStore(STORE_NAME, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.put(record);
        req.onsuccess = () => res(record);
        req.onerror = () => rej(req.error);
      })
    );
  },

  getDocuments() {
    return this._withStore(STORE_NAME, 'readonly', (store) =>
      new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result.sort((a, b) => b.timestamp - a.timestamp));
        req.onerror = () => res([]); // return empty on error (same as before)
      })
    );
  },

  deleteDocument(id) {
    return this._withStore(STORE_NAME, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.delete(id);
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
      })
    );
  },

  saveTemplate(template) {
    const record = { ...template, id: template.id || Date.now().toString(), timestamp: Date.now() };
    return this._withStore(TEMPLATE_STORE, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.put(record);
        req.onsuccess = () => res(record);
        req.onerror = () => rej(req.error);
      })
    );
  },

  getTemplates() {
    return this._withStore(TEMPLATE_STORE, 'readonly', (store) =>
      new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result.sort((a, b) => b.timestamp - a.timestamp));
        req.onerror = () => res([]);
      })
    );
  },

  deleteTemplate(id) {
    return this._withStore(TEMPLATE_STORE, 'readwrite', (store) =>
      new Promise((res, rej) => {
        const req = store.delete(id);
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
      })
    );
  },
};
```

- [ ] **Step 2: Verify documents still load after refactor**

```bash
npm run dev
```

Open the app, go to "My Library". Existing documents should still appear (IndexedDB store names and keyPaths are unchanged). Save a new presentation and confirm it appears.

- [ ] **Step 3: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/server/content-service.js
git commit -m "refactor: extract _withStore helper in content-service, eliminating 80 lines of duplication"
```

---

## Task 8: Clean up brand-engine.js

**Files:**
- Create: `c:/Users/berol/Projekte/Visualize/src/constants/design-tokens.js`
- Modify: `c:/Users/berol/Projekte/Visualize/src/templates/brand-engine.js`

- [ ] **Step 1: Create `src/constants/design-tokens.js`**

```js
/**
 * Shared design token defaults.
 * Used as fallback values in BrandEngine when no brand tokens are configured.
 */
export const DEFAULT_COLORS = {
  surface: '#131316',
  text: '#ffffff',
  primary: '#4f46e5',
  secondary: '#10b981',
};
```

- [ ] **Step 2: Update `brand-engine.js` — remove dead `getLayoutStyles`, use design-tokens**

Replace the entire file with:

```js
import { DEFAULT_COLORS } from '../constants/design-tokens';

/**
 * BrandEngine transforms generic AI content into brand-compliant structures.
 */
export class BrandEngine {
  constructor(tokens) {
    this.tokens = tokens;
  }

  /**
   * Applies brand tokens to a slide structure.
   */
  applyToSlide(slide) {
    const colors = this.tokens?.colors || {};
    return {
      ...slide,
      styles: {
        backgroundColor: colors.surface || DEFAULT_COLORS.surface,
        color: colors.text || DEFAULT_COLORS.text,
        borderColor: colors.primary || DEFAULT_COLORS.primary,
        borderRadius: this.tokens?.borderRadius || '0.75rem',
        padding: this.tokens?.spacing || '1.5rem',
        fontFamily: this.tokens?.typography?.body || 'Inter, sans-serif',
      },
    };
  }
}
```

- [ ] **Step 3: Verify app still generates styled slides**

```bash
npm run dev
```

Generate a presentation in standard (non-Website) mode. Slides should render with brand styling. No console errors about BrandEngine.

- [ ] **Step 4: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/constants/design-tokens.js src/templates/brand-engine.js
git commit -m "refactor: remove dead getLayoutStyles from BrandEngine, extract design-tokens constants"
```

---

## Task 9: Dynamic imports for heavy export libraries

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/src/utils/pptx-exporter.js`
- Modify: `c:/Users/berol/Projekte/Visualize/src/utils/export-service.js`

This defers ~600KB of JS until the user first clicks Export — cutting initial load dramatically.

- [ ] **Step 1: Update `pptx-exporter.js` — remove static import, use dynamic**

Remove line 1:
```js
import pptxgen from "pptxgenjs";
```

Inside the `exportToPPTX` function, before `let pptx = new pptxgen();`, add:
```js
  const { default: pptxgen } = await import('pptxgenjs');
```

The full function start becomes:
```js
export const exportToPPTX = async (presentationTitle, slides, brandTokens) => {
  const { default: pptxgen } = await import('pptxgenjs');
  let pptx = new pptxgen();
  // ... rest unchanged
```

- [ ] **Step 2: Update `export-service.js` — remove static imports, use dynamic**

Remove lines 1–2:
```js
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
```

Inside the `exportToPdf` function, before the `new jsPDF(...)` call, add:
```js
  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf'); // named export — NOT { default: jsPDF }
```

The full function start becomes:
```js
export const exportToPdf = async (containerId, fileName = 'presentation.pdf') => {
  const container = document.getElementById(containerId);
  if (!container) return;

  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf');

  const pdf = new jsPDF('l', 'mm', 'a4');
  // ... rest unchanged
```

- [ ] **Step 3: Verify export still works**

```bash
npm run dev
```

Generate a presentation, click "Export to PPTX". The download should succeed. The first click may have a brief delay (loading the 500KB library) — that's expected and correct.

- [ ] **Step 4: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add src/utils/pptx-exporter.js src/utils/export-service.js
git commit -m "perf: lazy-load pptxgenjs, html2canvas, jspdf on first export (~600KB off initial bundle)"
```

---

## Task 10: vite.config.js improvements

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/vite.config.js`

> **Note:** `vite.config.js` is an ESM module (`"type": "module"` in package.json). `__dirname` does NOT exist in ESM — use `fileURLToPath` instead.
> `framer-motion` is intentionally NOT in `manualChunks` — it's lazy-loaded via `React.lazy(CanvasRenderer)` and manually chunking it would cause Rollup to double-bundle it.

- [ ] **Step 1: Replace `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': `${__dirname}src`,
    },
  },
  build: {
    sourcemap: 'hidden',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'icons': ['lucide-react'],
        },
      },
    },
  },
})
```

- [ ] **Step 2: Verify dev server starts correctly with the alias**

```bash
npm run dev
```

Expected: Dev server starts. Open the app — no errors. The `@` alias works in new imports (e.g. `import { renderMarkdown } from '@/utils/markdown-parser'`). Existing relative imports are unaffected.

- [ ] **Step 3: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add vite.config.js
git commit -m "build: add @ path alias, vendor chunk splitting, and hidden sourcemaps"
```

---

## Task 11: ESLint config

**Files:**
- Create: `c:/Users/berol/Projekte/Visualize/eslint.config.js`
- Modify: `c:/Users/berol/Projekte/Visualize/package.json` (add devDependencies via npm)

> `eslint-plugin-react-hooks` v4.6 does not natively support ESLint flat config format. `FlatCompat` from `@eslint/eslintrc` is the bridge.

- [ ] **Step 1: Install missing devDependencies**

```bash
cd c:/Users/berol/Projekte/Visualize
npm install --save-dev @eslint/eslintrc @eslint/js
```

- [ ] **Step 2: Create `eslint.config.js`**

```js
import js from '@eslint/js'
import { FlatCompat } from '@eslint/eslintrc'
import reactPlugin from 'eslint-plugin-react'
import reactRefresh from 'eslint-plugin-react-refresh'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const compat = new FlatCompat({ baseDirectory: __dirname })

export default [
  js.configs.recommended,
  ...compat.extends('plugin:react-hooks/recommended'),
  {
    plugins: {
      react: reactPlugin,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off', // React 17+ JSX transform — no import needed
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
    settings: {
      react: { version: 'detect' },
    },
  },
]
```

- [ ] **Step 3: Run lint and verify it executes without config errors**

```bash
cd c:/Users/berol/Projekte/Visualize
npm run lint 2>&1 | head -30
```

Expected: Lint runs and outputs warnings/errors (not "no config file found"). The PPTXPreview hooks violation we just fixed should no longer appear. There may be unused-variable warnings in other files — those are advisory, not blockers.

- [ ] **Step 4: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add eslint.config.js package.json package-lock.json
git commit -m "chore: add ESLint flat config with react-hooks support via FlatCompat"
```

---

## Task 12: CSS fixes

**Files:**
- Modify: `c:/Users/berol/Projekte/Visualize/index.html`
- Modify: `c:/Users/berol/Projekte/Visualize/src/styles/Slide.css` (remove blocking `@import`)
- Modify: `c:/Users/berol/Projekte/Visualize/src/styles/App.css` (remove duplicate `@keyframes fadeIn`)
- Modify: `c:/Users/berol/Projekte/Visualize/src/styles/Settings.css` (remove duplicate keyframes, fix font)

- [ ] **Step 1: Move Google Fonts loading to `index.html`**

In `index.html`, add these lines inside `<head>` after the `<meta viewport>` tag:
```html
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
```

- [ ] **Step 2: Remove the blocking `@import` from `Slide.css`**

Open `src/styles/Slide.css`. Delete line 1 (the Google Fonts `@import url(...)` statement). The fonts are now loaded via `index.html`.

- [ ] **Step 3: Remove duplicate `@keyframes fadeIn` from `App.css`**

Open `src/styles/App.css`. Find the `@keyframes fadeIn` definition (around line 59). Delete it — the canonical definition should stay in whichever file uses it. Keep the one in `Settings.css`.

- [ ] **Step 4: Remove duplicate `@keyframes fadeIn` from `Settings.css` if it duplicates App.css**

Check both files — they both define `@keyframes fadeIn`. Since we deleted from `App.css`, verify `Settings.css` still has it. If both were defining the same keyframes, one deletion is sufficient.

- [ ] **Step 5: Fix JetBrains Mono reference in `Settings.css`**

In `Settings.css`, find `font-family: 'JetBrains Mono', monospace` (around line 200 in `.color-hex`). This is now valid since the font is loaded in `index.html` (Step 1).

- [ ] **Step 6: Fix `-moz-osx-view-smoothing` typo in `src/styles/index.css`**

Open `src/styles/index.css`. Find `-moz-osx-view-smoothing: grayscale` (line ~13). Delete this line — it is not a valid CSS property and is dead code.

- [ ] **Step 7: Verify styles still look correct**

```bash
npm run dev
```

Open the app. Check:
- Fonts render correctly (Inter for UI, JetBrains Mono in color hex inputs)
- Slide views still render with proper styles
- Dark/light theme toggle still works
- No console CSS warnings

- [ ] **Step 8: Commit**

```bash
cd c:/Users/berol/Projekte/Visualize
git add index.html src/styles/Slide.css src/styles/App.css src/styles/Settings.css src/styles/index.css
git commit -m "fix: move font loading to index.html, deduplicate @keyframes fadeIn, fix invalid CSS property"
```

---

## Completion Checklist

After all 12 tasks:

- [ ] `npm run dev` starts without errors
- [ ] `npm run build` produces a clean build
- [ ] `npm run lint` runs without config errors
- [ ] Canvas view is accessible via "Canvas" sidebar item
- [ ] Selecting "Website" layout + Generate triggers Canvas generation and displays the result
- [ ] All 4 section types render distinctly (content-grid, feature-reveal, interactive-chart, visual-quote)
- [ ] Hero style variants (glassmorphism/gradient/dark) produce different visual treatments
- [ ] Framer Motion animations fire on scroll (scroll-reveal), loop (float, pulse)
- [ ] Standard Presentation mode still works (non-Canvas path unchanged)
- [ ] PPTX export still works (dynamic import)
- [ ] Documents still persist in IndexedDB (content-service refactor)
- [ ] No React hooks warning in browser console (PPTXPreview fix)
- [ ] Initial bundle is significantly smaller (heavy libs deferred)
