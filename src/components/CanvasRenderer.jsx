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
