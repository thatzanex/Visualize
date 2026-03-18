import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import {
  LayoutDashboard,
  FileText,
  MonitorPlay,
  Clock,
  LifeBuoy,
  Search,
  Settings,
  Sparkles,
  ArrowRight,
  Zap,
  PenTool,
  Settings as Cog,
  Layout,
  ChevronDown,
  Paperclip,
  Palette,
  Key,
  History,
  X,
  CreditCard,
  User,
  ShieldCheck,
  Globe,
  Upload,
  Layers,
  Component,
  Command,
  HelpCircle,
  Archive,
  Github,
  Chrome,
  SlidersHorizontal,
  LogOut,
  Play,
  Loader2
} from 'lucide-react';
import { GeminiService } from './server/gemini-client';
import { BrandEngine } from './templates/brand-engine';
import defaultBrandTokens from './styles/brand-tokens.json';
import { getSecureKey } from './utils/encryption';
import { exportToPdf } from './utils/export-service';
import { exportToPPTX } from './utils/pptx-exporter';
import SettingsModal from './components/SettingsModal';
import Slide from './components/Slide';
import { authService } from './utils/auth-service';
import { contentService } from './server/content-service';
import DeleteConfirmationModal from './components/DeleteConfirmationModal';
import PPTXPreview from './components/PPTXPreview';
import { publishService } from './utils/publish-service';
const CanvasRenderer = lazy(() => import('./components/CanvasRenderer'));

const SidebarItem = ({ icon: Icon, label, active, badge, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${active
      ? 'bg-white/10 text-purple-500 font-medium'
      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
      }`}
  >
    <div className="flex items-center gap-3">
      <Icon size={18} className={active ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'} />
      <span className="text-sm">{label}</span>
    </div>
    {badge && (
      <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold tracking-wide">
        {badge}
      </span>
    )}
  </button>
);

const QuickStarterCard = ({ icon: Icon, title, description, color, onClick }) => (
  <button
    onClick={onClick}
    className="flex flex-col text-left p-4 rounded-xl border border-zinc-800/50 bg-zinc-900/30 hover:bg-zinc-800/50 hover:border-zinc-700/50 transition-all duration-300 group"
  >
    <div className={`p-2 rounded-lg mb-3 w-fit ${color}`}>
      <Icon size={18} />
    </div>
    <h3 className="text-zinc-100 font-medium text-sm mb-1 group-hover:text-purple-500 transition-colors">{title}</h3>
    <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2">{description}</p>
  </button>
);

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const displayMessage = typeof message === 'string' ? message : JSON.stringify(message);

  return (
    <div className={`fixed bottom-8 right-8 px-6 py-4 rounded-xl border shadow-2xl z-[150] animate-in slide-in-from-right-full duration-300 flex items-center gap-3 ${type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
      }`}>
      <div className="shrink-0">
        {type === 'success' ? <Sparkles size={18} /> : <LifeBuoy size={18} />}
      </div>
      <span className="text-sm font-medium line-clamp-2 max-w-md">{displayMessage}</span>
      <button onClick={onClose} className="ml-4 hover:bg-white/10 p-1 rounded-md transition-colors shrink-0">
        <X size={14} />
      </button>
    </div>
  );
};

const WelcomeModal = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="bg-[#131316] w-full max-w-md p-8 rounded-3xl border border-zinc-800 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <div className="w-20 h-20 flex items-center justify-center mb-6 mx-auto">
          <img src="/logo.png" alt="Visualize Logo" className="w-full h-full object-contain drop-shadow-lg" />
        </div>
        <h2 className="text-2xl font-semibold text-center text-purple-500 mb-2">Welcome to Visualize</h2>
        <p className="text-zinc-400 text-center mb-8 text-sm">Visualize is a free, local-first platform. Sign in to personalize your workspace.</p>

        <div className="space-y-3 mb-8">
          <button
            onClick={async () => onSave(await authService.loginWithProvider('github'))}
            className="w-full py-3 bg-[#24292F] hover:bg-[#24292F]/90 rounded-xl font-medium transition-all flex items-center justify-center gap-3 border border-white/5 force-white"
          >
            <Github size={20} className="force-white" />
            <span className="force-white">Continue with GitHub</span>
          </button>

          <button
            disabled
            title="Currently Disabled"
            className="w-full py-3 bg-[#2F2F2F] rounded-xl font-medium transition-all flex items-center justify-center gap-3 cursor-not-allowed opacity-50 border border-white/5 force-white"
          >
            <svg width="20" height="20" viewBox="0 0 21 21">
              <rect x="1" y="1" width="9" height="9" fill="#f25022" />
              <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
              <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
              <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
            </svg>
            <span className="force-white">Microsoft Account (Disabled)</span>
          </button>
        </div>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#131316] px-2 text-zinc-500">Or continue with name</span></div>
        </div>

        <div className="space-y-4">
          <div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nicola Tesla"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-purple-500 outline-none focus:border-indigo-500/50 transition-colors"
            />
          </div>
          <button
            onClick={() => { if (name) onSave({ name }); }}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-medium transition-all shadow-lg shadow-indigo-600/20 force-white"
          >
            Start Crafting
          </button>
        </div>
      </div>
    </div>
  );
};

const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="bg-[#131316] w-full max-w-md p-6 rounded-3xl border border-zinc-800 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
            <LogOut size={24} className="text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-purple-500">Log Out</h2>
            <p className="text-sm text-zinc-400">Are you sure you want to end your session?</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-medium text-zinc-300 hover:text-purple-500 hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-purple-500 rounded-xl font-medium transition-all border border-red-500/20 hover:border-red-500 shadow-lg shadow-red-500/10 border-transparent"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

const Dropdown = ({ label, icon: Icon, items, onSelect, colorClass }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-700"
      >
        <Icon size={14} className={colorClass} />
        {label}
        <ChevronDown size={14} className={`text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-[#1A1A1D] border border-zinc-800 rounded-lg shadow-2xl z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => { onSelect(item); setIsOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-purple-500 hover:bg-zinc-800 transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [slides, setSlides] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [brandTokens, setBrandTokens] = useState({
    ...defaultBrandTokens,
    brandName: defaultBrandTokens.brandName || "Default",
    primaryColor: defaultBrandTokens.colors?.primary || "#4f46e5",
    secondaryColor: defaultBrandTokens.colors?.secondary || "#10b981",
    colors: {
      ...defaultBrandTokens.colors,
      primary: defaultBrandTokens.colors?.primary || "#4f46e5",
      secondary: defaultBrandTokens.colors?.secondary || "#10b981",
      surface: defaultBrandTokens.colors?.surface || "#131316",
      text: defaultBrandTokens.colors?.text || "#ffffff"
    }
  });
  const [activeView, setActiveView] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser() || { name: 'Guest' });
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [layout, setLayout] = useState('Presentation');
  const [savedDocs, setSavedDocs] = useState([]);
  const [toast, setToast] = useState(null);
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(!authService.getCurrentUser());
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [deleteModalConfig, setDeleteModalConfig] = useState({ isOpen: false, docId: null, title: '', type: 'document' });
  const [currentPPTXUrl, setCurrentPPTXUrl] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [canvasData, setCanvasData] = useState(null);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', brandTokens.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', brandTokens.secondaryColor);
  }, [brandTokens]);

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const fetchData = async () => {
    try {
      const [docs, templates] = await Promise.all([
        contentService.getDocuments(),
        contentService.getTemplates()
      ]);
      setSavedDocs(docs);
      setSavedTemplates(templates);
    } catch (e) {
      console.error("Fetch data failed", e);
    }
  };

  useEffect(() => {
    fetchData();

    // Check for OAuth callback
    authService.handleProviderCallback().then(user => {
      if (user) {
        setCurrentUser(user);
        setIsWelcomeOpen(false);
        setToast({ message: `Successfully authenticated with GitHub!`, type: 'success' });
      }
    });
  }, []);

  const brandEngine = useMemo(() => new BrandEngine(brandTokens), [brandTokens]);

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setCurrentPPTXUrl(null); // Clear previous preview
    try {
      const apiKey = getSecureKey('GEMINI_API_KEY') || import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        setIsSettingsOpen(true);
        setIsGenerating(false);
        return;
      }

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
          setLayout('Presentation');
        }
        return;
      }

      const gemini = new GeminiService(apiKey);
      const data = await gemini.generatePresentationContent(prompt);

      const styledSlides = data.slides.map(s => ({
        ...s,
        brandStyles: brandEngine.applyToSlide(s).styles
      }));

      setSlides(styledSlides);
      setActiveSlideIndex(0);

      // Auto-save to persistence
      await contentService.saveDocument({
        title: prompt.substring(0, 30) + (prompt.length > 30 ? '...' : ''),
        slides: styledSlides,
        type: layout
      });
      fetchData();
      setToast({ message: 'Presentation successfully drafted!', type: 'success' });

      // Auto-publish for Iframe preview
      try {
        setIsPublishing(true);
        const { blob, fileName } = await exportToPPTX(prompt, styledSlides, brandTokens);
        const url = await publishService.uploadForPreview(blob, fileName);
        setCurrentPPTXUrl(url);
      } catch (err) {
        console.error("Auto-publish failed:", err);
        setToast({ message: 'Cloud preview upload failed. Please try again (network/provider).', type: 'error' });
      } finally {
        setIsPublishing(false);
      }
    } catch (error) {
      console.error("Generation failed:", error);
      setToast({ message: error.message || 'Generation failed. Check your API key', type: 'error' });
      if (error.message?.includes('key') || error.message?.includes('400')) {
        setActiveView('settings');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExtractBrand = async () => {
    setIsGenerating(true);
    setToast({ message: 'Analyzing template for brand identity...', type: 'success' });

    // Simulate AI extraction delay
    await new Promise(r => setTimeout(r, 2000));

    const extractedTokens = {
      ...brandTokens,
      primaryColor: '#4f46e5',
      secondaryColor: '#10b981',
      brandName: 'Extracted Design'
    };

    setBrandTokens(extractedTokens);
    setToast({ message: 'Brand identity extracted successfully!', type: 'success' });
    setIsGenerating(false);
  };

  const handleExport = async () => {
    await exportToPdf('slides-grid-container', 'my-presentation.pdf');
  };

  const handleExportPPTX = async () => {
    try {
      setToast({ message: 'Generating PowerPoint file...', type: 'success' });
      const { blob, fileName } = await exportToPPTX(prompt || "My Presentation", slides, brandTokens);
      
      // Trigger manual download
      const safeBlob = blob instanceof Blob
        ? blob
        : new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      const url = window.URL.createObjectURL(safeBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Let the browser start the download before revoking.
      window.setTimeout(() => window.URL.revokeObjectURL(url), 0);

      setToast({ message: 'PPTX downloaded successfully!', type: 'success' });
    } catch (err) {
      console.error("PPTX Export Error:", err);
      setToast({ message: 'Failed to export PPTX', type: 'error' });
    }
  };

  const handleDeleteClick = (item, type = 'document') => {
    setDeleteModalConfig({
      isOpen: true,
      docId: item.id,
      title: item.title,
      type
    });
  };

  const confirmDelete = async () => {
    if (!deleteModalConfig.docId) return;

    try {
      if (deleteModalConfig.type === 'template') {
        await contentService.deleteTemplate(deleteModalConfig.docId);
      } else {
        await contentService.deleteDocument(deleteModalConfig.docId);

        // If the deleted document is the one currently loaded in the editor, clear it
        if (slides.length > 0 && prompt === deleteModalConfig.title) {
          setSlides([]);
          setPrompt('');
        }
      }

      fetchData();
      setToast({ message: `${deleteModalConfig.type === 'template' ? 'Template' : 'Document'} deleted successfully`, type: 'success' });
    } catch (error) {
      console.error("Delete failed:", error);
      setToast({ message: 'Failed to delete item', type: 'error' });
    } finally {
      setDeleteModalConfig({ isOpen: false, docId: null, title: '', type: 'document' });
    }
  };

  const handlePreviewPPTX = async (doc) => {
    try {
      setIsPublishing(true);
      setActiveView('dashboard');
      setSlides(doc.slides);
      setPrompt(doc.title);
      
      const { blob, fileName } = await exportToPPTX(doc.title, doc.slides, brandTokens);
      const url = await publishService.uploadForPreview(blob, fileName);
      setCurrentPPTXUrl(url);
    } catch (err) {
      console.error("Preview publish failed:", err);
      setToast({ message: 'Failed to generate cloud preview.', type: 'error' });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-zinc-100 font-sans overflow-hidden selection:bg-indigo-500/30">

      {/* --- SIDEBAR --- */}
      <aside className="w-64 border-r border-zinc-800/50 bg-[#0E0E11] flex flex-col z-20 shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-zinc-800/50">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Visualize Logo" className="w-8 h-8 object-contain drop-shadow-md" />
            <span className="font-semibold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-pink-500">
              Visualize
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div className="space-y-1">
            <p className="px-3 text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-2">Workspace</p>
            <SidebarItem
              icon={Command}
              label="Dashboard"
              active={activeView === 'dashboard'}
              onClick={() => setActiveView('dashboard')}
            />
            <SidebarItem
              icon={Archive}
              label="My Library"
              active={activeView === 'documents'}
              onClick={() => setActiveView('documents')}
            />
            <SidebarItem
              icon={MonitorPlay}
              label="Showreel"
              badge="LIVE"
              active={activeView === 'presentations'}
              onClick={() => setActiveView('presentations')}
            />
            <SidebarItem
              icon={Globe}
              label="Canvas"
              badge="NEW"
              active={activeView === 'canvas'}
              onClick={() => setActiveView('canvas')}
            />
          </div>

          <div className="space-y-1">
            <p className="px-3 text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-2">Resources</p>
            <SidebarItem
              icon={History}
              label="History"
              active={activeView === 'history'}
              onClick={() => setActiveView('history')}
            />
            <SidebarItem
              icon={Layers}
              label="Templates"
              active={activeView === 'templates'}
              onClick={() => setActiveView('templates')}
            />
          </div>
        </div>

        <div className="p-4 border-t border-zinc-800/50 space-y-1">
          <SidebarItem
            icon={Settings}
            label="Settings"
            active={activeView === 'settings'}
            onClick={() => setActiveView('settings')}
          />
          <SidebarItem
            icon={HelpCircle}
            label="Support"
            active={activeView === 'support'}
            onClick={() => setActiveView('support')}
          />

          <div className="pt-2 flex flex-wrap gap-2 px-3 text-[10px] text-zinc-600">
            <button onClick={() => setActiveView('privacy')} className="hover:text-zinc-400">Privacy</button>
            <span>•</span>
            <button onClick={() => setActiveView('terms')} className="hover:text-zinc-400">Terms</button>
          </div>

          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2 mt-2 rounded-lg hover:bg-red-500/10 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 overflow-hidden flex items-center justify-center shrink-0">
              {currentUser.avatar ? (
                <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs font-semibold text-indigo-300">
                  {currentUser.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?'}
                </span>
              )}
            </div>
            <div className="flex flex-col items-start flex-1 min-w-0">
              <span className="text-sm font-medium text-zinc-200">{currentUser.name}</span>
              <span className="text-xs text-zinc-500">
                {currentUser.provider === 'github' ? 'github' :
                  currentUser.provider === 'microsoft' ? 'microsoft' :
                    'local login'}
              </span>
            </div>
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 relative flex flex-col">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

        <header className="h-16 px-8 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <span>Workspace</span>
            <Cog size={14} className="text-zinc-500 transition-transform group-hover:rotate-90 duration-500" />
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800 rounded-lg transition-all duration-300"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sparkles size={18} /> : <Zap size={18} />}
            </button>
            {slides.length > 0 && (
              <button
                onClick={handleExportPPTX}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-500 bg-slate-800 rounded-lg hover:bg-slate-700 transition-all shadow-lg shadow-black/20 hover:scale-[1.02] active:scale-[0.98] border border-white/5"
              >
                <MonitorPlay size={16} className="text-emerald-400" />
                <span className="text-purple-500">Export to PPTX</span>
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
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

            {activeView === 'dashboard' && (
              <>
                <div className="mb-10 text-center">
                  <h1 className="text-4xl font-semibold tracking-tight text-purple-500 mb-3">
                    What are we crafting today?
                  </h1>
                  <p className="text-zinc-400 text-lg">
                    Describe your document or presentation. I'll structure and design it based on your brand.
                  </p>
                </div>

                <div
                  className={`relative bg-[#131316] rounded-2xl border transition-all duration-300 shadow-2xl ${isFocused
                    ? 'border-indigo-500/50 shadow-[0_0_30px_-5px_rgba(99,102,241,0.15)]'
                    : 'border-zinc-800/80 hover:border-zinc-700/80 shadow-black/50'
                    }`}
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/50 bg-zinc-900/20 rounded-t-2xl">
                    <div className="flex gap-2">
                      <Dropdown
                        label={brandTokens.brandName || 'Brand Styling'}
                        icon={Palette}
                        colorClass="text-indigo-400"
                        items={[
                          { label: brandTokens.brandName || 'Default Brand' },
                          { label: 'Configure Brand...', action: 'settings' }
                        ]}
                        onSelect={(item) => item.action === 'settings' ? setIsSettingsOpen(true) : null}
                      />
                      <Dropdown
                        label={layout}
                        icon={MonitorPlay}
                        colorClass="text-emerald-400"
                        items={[
                          { label: 'Presentation' },
                          { label: 'Document' },
                          { label: 'Infographic' },
                          { label: 'Website' }
                        ]}
                        onSelect={(item) => setLayout(item.label)}
                      />
                    </div>
                    <button className="p-1.5 text-zinc-500 hover:text-zinc-300 rounded-md hover:bg-zinc-800 transition-colors tooltip" title="Advanced Settings">
                      <SlidersHorizontal size={16} />
                    </button>
                  </div>

                  <div className="p-4">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      disabled={isGenerating}
                      placeholder="e.g., Create a 5-slide pitch deck for our new anti-gravity propulsion system..."
                      className="w-full bg-transparent text-zinc-100 placeholder:text-zinc-500 resize-none outline-none text-base leading-relaxed min-h-[140px]"
                    />
                  </div>

                  <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/20 rounded-b-2xl">
                    <div className="flex items-center gap-1">
                      <button className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-2 text-sm">
                        <Paperclip size={18} />
                        <span className="hidden sm:inline">Attach Data</span>
                      </button>
                      <button
                        onClick={() => setActiveView('templates')}
                        className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-2 text-sm"
                      >
                        <Layout size={18} />
                        <span className="hidden sm:inline">Explore Templates</span>
                      </button>
                    </div>

                    <button
                      onClick={handleGenerate}
                      disabled={prompt.length === 0 || isGenerating}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 ${prompt.length > 0 && !isGenerating
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-purple-500 shadow-lg shadow-indigo-600/20'
                        : 'bg-zinc-200/50 dark:bg-zinc-800/50 text-zinc-400 dark:text-zinc-500 cursor-not-allowed border border-zinc-200/50 dark:border-transparent'
                        }`}
                    >
                      <Sparkles size={16} className={isGenerating ? "animate-spin" : (prompt.length > 0 ? "animate-pulse" : "")} />
                      {isGenerating ? 'Generating...' : 'Generate Draft'}
                    </button>
                  </div>
                </div>

                {/* Results Section - PowerPoint Style */}
                {slides.length > 0 && (
                  <div className="mt-16 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-medium text-zinc-200">Cloud PPTX Preview</h2>
                      </div>
                      <div className="text-xs text-zinc-500 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                        SLIDE {activeSlideIndex + 1} OF {slides.length}
                      </div>
                    </div>

                    <div className="min-h-[500px]">
                      <div className="aspect-[16/9] w-full bg-[#0a0a0b] rounded-3xl border border-zinc-800/80 shadow-2xl overflow-hidden relative group">
                        {currentPPTXUrl ? (
                          <PPTXPreview url={currentPPTXUrl} className="group" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                            <p className="text-zinc-300 font-medium mb-2">No cloud preview yet</p>
                            <p className="text-zinc-500 text-sm mb-6 max-w-md">
                              Generate a draft or click “Preview PPTX” from your Library to upload the PPTX and load it here.
                            </p>
                            <button
                              onClick={() => handlePreviewPPTX({ title: prompt || 'My Presentation', slides })}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-purple-500 rounded-xl text-sm font-medium transition-all"
                            >
                              Upload & Preview PPTX
                            </button>
                          </div>
                        )}

                        {isPublishing && (
                          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-30 flex items-center justify-center">
                            <div className="bg-zinc-900 border border-zinc-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-2xl">
                              <Loader2 size={18} className="text-indigo-500 animate-spin" />
                              <span className="text-sm font-medium text-purple-500">Uploading PPTX for cloud preview...</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Starters */}
                {!slides.length && (
                  <div className="mt-12">
                    <div className="flex items-center justify-between mb-4 px-1">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Suggested Starters</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <QuickStarterCard
                        onClick={() => setPrompt("Generate a standard 8-slide kickoff deck including timeline, roles, and initial milestones.")}
                        icon={Zap}
                        title="Project Kickoff"
                        description="Standard 8-slide kickoff deck including timeline, roles, and milestones."
                        color="bg-amber-500/10 text-amber-400"
                      />
                      <QuickStarterCard
                        onClick={() => setPrompt("Create a quarterly review document structured for performance metrics and key OKRs.")}
                        icon={FileText}
                        title="Quarterly Review"
                        description="Performance metrics and key OKRs structure."
                        color="bg-emerald-500/10 text-emerald-400"
                      />
                      <QuickStarterCard
                        onClick={() => setPrompt("Create a high-impact sales pitch designed for enterprise client acquisition.")}
                        icon={MonitorPlay}
                        title="Sales Pitch"
                        description="Digital pitch designed for enterprise acquisition."
                        color="bg-blue-500/10 text-blue-400"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {activeView === 'documents' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-purple-500">My Library</h2>
                  <span className="text-sm text-zinc-500">{savedDocs.length} Documents</span>
                </div>
                {savedDocs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <FileText size={48} className="text-zinc-700 mb-4" />
                    <p className="text-zinc-500">No documents found.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedDocs.map(doc => (
                      <div key={doc.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors group">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm font-medium text-purple-500 truncate flex-1 mr-2">{doc.title}</h3>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] uppercase font-bold">
                            {doc.type}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500 mb-4">
                          {new Date(doc.timestamp).toLocaleDateString()} at {new Date(doc.timestamp).toLocaleDateString()}
                        </p>
                        <div className="flex gap-2">
                           <button
                             onClick={() => handlePreviewPPTX(doc)}
                             className="flex-1 px-3 py-1.5 bg-indigo-600/10 text-indigo-400 rounded-lg text-xs hover:bg-indigo-600 hover:text-purple-500 transition-all font-medium"
                           >
                             Preview PPTX
                           </button>
                           <button
                             onClick={() => { setSlides(doc.slides); setPrompt(doc.title); setCurrentPPTXUrl(null); setActiveView('dashboard'); }}
                             className="px-3 py-1.5 bg-zinc-800 text-zinc-300 rounded-lg text-xs hover:bg-zinc-700 transition-colors"
                           >
                             Open
                           </button>
                          <button
                            onClick={() => handleDeleteClick(doc)}
                            className="p-1.5 text-zinc-600 hover:text-red-400 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeView === 'presentations' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h2 className="text-2xl font-semibold text-purple-500">Showreel</h2>
                    <p className="text-sm text-zinc-500">Your high-impact visual decks.</p>
                  </div>
                  <span className="text-xs font-mono text-zinc-600 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-full">
                    {savedDocs.filter(d => d.type?.toLowerCase() === 'presentation').length} DECKS
                  </span>
                </div>

                {savedDocs.filter(d => d.type?.toLowerCase() === 'presentation').length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-32 text-center bg-[#131316] border border-zinc-800 border-dashed rounded-3xl">
                    <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 text-zinc-700">
                      <MonitorPlay size={32} />
                    </div>
                    <h3 className="text-xl font-medium text-zinc-300 mb-2">No Presentations Yet</h3>
                    <p className="max-w-xs text-zinc-500 text-sm">Create and save your first presentation from the Dashboard to see it here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedDocs.filter(d => d.type?.toLowerCase() === 'presentation').map(doc => (
                      <div key={doc.id} className="group relative bg-[#131316] border border-zinc-800 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all duration-500">
                        <div className="aspect-[16/9] bg-zinc-950 flex items-center justify-center p-6 bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
                          <div className="text-center">
                            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mx-auto mb-3 text-purple-500/20 group-hover:text-purple-500/40 transition-colors">
                              <Layout size={24} />
                            </div>
                            <span className="text-[10px] text-zinc-600 font-bold tracking-widest uppercase">Preview</span>
                          </div>
                        </div>
                        <div className="p-5">
                          <h3 className="text-sm font-semibold text-purple-500 mb-1 group-hover:text-indigo-400 transition-colors">{doc.title}</h3>
                          <p className="text-[10px] text-zinc-500 mb-6 uppercase tracking-wider">
                            {doc.slides.length} SLIDES • {new Date(doc.timestamp).toLocaleDateString()}
                          </p>
                          <div className="flex gap-2">
                             <button
                               onClick={() => handlePreviewPPTX(doc)}
                               className="flex-1 px-3 py-2 bg-indigo-600 text-purple-500 rounded-lg text-xs font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/10"
                             >
                               PREVIEW PPTX
                             </button>
                             <button
                               onClick={() => { setSlides(doc.slides); setPrompt(doc.title); setCurrentPPTXUrl(null); setActiveView('dashboard'); }}
                               className="px-3 py-2 bg-zinc-800 text-zinc-400 rounded-lg hover:text-purple-500 transition-colors"
                             >
                               EDIT
                             </button>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteClick(doc)}
                          className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-md rounded-lg text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeView === 'history' && (
              <div className="flex flex-col items-center justify-center h-full text-center py-20">
                <Clock size={48} className="text-zinc-700 mb-4" />
                <h2 className="text-xl font-medium text-zinc-300 mb-2">Recent Work</h2>
                <p className="text-zinc-500">Your visual history will be preserved as you generate more drafts.</p>
              </div>
            )}

            {activeView === 'settings' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between border-b border-zinc-800/50 pb-6">
                  <div>
                    <h2 className="text-3xl font-semibold text-purple-500 mb-2">Workspace Settings</h2>
                    <p className="text-zinc-500 text-sm">Manage your workspace configuration and brand identity.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Account & Keys */}
                  <div className="lg:col-span-2 space-y-8">
                    <section className="bg-[#131316] p-6 rounded-2xl border border-zinc-800/80">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                          <User size={20} className="text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-medium text-purple-500">Identity</h3>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-[#fff] font-bold shadow-lg overflow-hidden shrink-0">
                            {currentUser.avatar ? (
                              <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                            ) : (
                              currentUser.name.split(' ').map(n => n[0]).join('')
                            )}
                          </div>
                          <div>
                            <p className="text-purple-500 font-medium">{currentUser.name}</p>
                            <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] uppercase font-bold border border-indigo-500/20">
                              {currentUser.provider === 'github' ? 'github' :
                                currentUser.provider === 'microsoft' ? 'microsoft' :
                                  'local login'}
                            </span>
                          </div>
                        </div>
                        <button className="text-sm text-zinc-500 hover:text-purple-500 transition-colors">Edit Profile</button>
                      </div>
                    </section>

                    <section className="bg-[#131316] p-6 rounded-2xl border border-zinc-800/80">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-amber-500/10 rounded-lg">
                          <ShieldCheck size={20} className="text-amber-400" />
                        </div>
                        <h3 className="text-lg font-medium text-purple-500">Advanced AI Orchestration</h3>
                      </div>
                      <div className="space-y-3">
                        <div className="p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl flex items-center justify-between group">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <Globe size={16} className="text-emerald-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-zinc-300">Google Gemini</p>
                              <p className="text-[10px] text-zinc-500">Model: flash-1.5</p>
                            </div>
                          </div>
                          <button onClick={() => setIsSettingsOpen(true)} className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-500 hover:text-purple-500 transition-colors">Configure</button>
                        </div>

                        <div className="p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl flex items-center justify-between group opacity-60">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                              <Sparkles size={16} className="text-indigo-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-zinc-300">OpenAI GPT-4</p>
                              <p className="text-[10px] text-zinc-500">Status: Disconnected</p>
                            </div>
                          </div>
                          <button onClick={() => setIsSettingsOpen(true)} className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-500 hover:text-purple-500 transition-colors">Setup</button>
                        </div>

                        <div className="p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl flex items-center justify-between group opacity-60">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                              <Zap size={16} className="text-amber-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-zinc-300">Anthropic Claude</p>
                              <p className="text-[10px] text-zinc-500">Status: Disconnected</p>
                            </div>
                          </div>
                          <button onClick={() => setIsSettingsOpen(true)} className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-500 hover:text-purple-500 transition-colors">Setup</button>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Right Column: Branding */}
                  <div className="space-y-8">
                    <section className="bg-indigo-600/5 p-6 rounded-2xl border border-indigo-500/10">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                          <Palette size={20} className="text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-medium text-purple-500">Visual Brand</h3>
                      </div>
                      <div className="space-y-6">
                        <div>
                          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Project Palette</p>
                          <div className="flex gap-2">
                            <div className="w-8 h-8 rounded-full border border-white/10 shadow-lg" style={{ backgroundColor: brandTokens.primaryColor }} />
                            <div className="w-8 h-8 rounded-full border border-white/10 shadow-lg" style={{ backgroundColor: brandTokens.secondaryColor }} />
                            <div className="w-8 h-8 rounded-full border border-white/10 shadow-lg" style={{ backgroundColor: brandTokens.accentColor || '#6366f1' }} />
                          </div>
                        </div>
                        <button
                          onClick={handleExtractBrand}
                          className="w-full flex items-center justify-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors text-sm text-purple-500"
                        >
                          <Upload size={16} />
                          Extract from Template
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            )}

            {activeView === 'templates' && (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                <div className="flex items-center justify-between border-b border-zinc-800/50 pb-6">
                  <div>
                    <h2 className="text-3xl font-semibold text-purple-500 mb-2">My Template Gallery</h2>
                    <p className="text-zinc-500 text-sm">Reusable styles and blueprints for your presentations.</p>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-500 bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-all">
                    <PenTool size={16} />
                    Create Template
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedTemplates.length === 0 ? (
                    <div
                      onClick={async () => {
                        await contentService.saveTemplate({
                          title: 'Minimalist Corporate',
                          primaryColor: '#1a1a1a',
                          secondaryColor: '#4f46e5'
                        });
                        fetchData();
                      }}
                      className="lg:col-span-3 py-20 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-3xl bg-[#131316]/30 hover:border-indigo-500/50 cursor-pointer transition-all"
                    >
                      <div className="p-4 bg-zinc-900 rounded-2xl mb-4 text-zinc-600">
                        <Layers size={48} />
                      </div>
                      <p className="text-zinc-400 font-medium">No templates saved yet</p>
                      <p className="text-zinc-600 text-sm mt-1">Click here to generate a Starter Template.</p>
                    </div>
                  ) : (
                    savedTemplates.map((tpl, idx) => (
                      <div key={idx} className="p-6 bg-[#131316] border border-zinc-800 rounded-2xl group hover:border-indigo-400/50 transition-all">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex gap-1.5">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tpl.primaryColor }} />
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tpl.secondaryColor }} />
                          </div>
                          <span className="text-[10px] text-zinc-600 font-mono">ID: {tpl.id.slice(-4)}</span>
                        </div>
                        <h3 className="text-purple-500 font-medium mb-1">{tpl.title}</h3>
                        <p className="text-xs text-zinc-500 mb-6">Last used {new Date(tpl.timestamp).toLocaleDateString()}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setBrandTokens({ ...brandTokens, primaryColor: tpl.primaryColor, secondaryColor: tpl.secondaryColor }); setActiveView('dashboard'); }}
                            className="flex-1 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 hover:text-purple-500 transition-all"
                          >
                            Apply Style
                          </button>
                          <button
                            onClick={async () => { handleDeleteClick(tpl, 'template'); }}
                            className="p-1.5 text-zinc-700 hover:text-red-400 transition-colors"
                          >
                            <Archive size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeView === 'support' && (
              <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center">
                  <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <LifeBuoy size={32} className="text-indigo-400" />
                  </div>
                  <h2 className="text-3xl font-semibold text-purple-500 mb-2">How can we help?</h2>
                  <p className="text-zinc-500">We're here to ensure your visualization journey is seamless.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button className="p-6 bg-[#131316] border border-zinc-800 rounded-2xl text-left hover:border-indigo-500/50 transition-all group">
                    <div className="p-2 bg-indigo-500/10 rounded-lg w-fit mb-4 group-hover:bg-indigo-500/20 transition-colors">
                      <FileText size={20} className="text-indigo-400" />
                    </div>
                    <h3 className="text-sm font-medium text-purple-500 mb-1">Documentation</h3>
                    <p className="text-xs text-zinc-500">Learn how to master prompts and brand extraction.</p>
                  </button>
                  <button className="p-6 bg-[#131316] border border-zinc-800 rounded-2xl text-left hover:border-emerald-500/50 transition-all group">
                    <div className="p-2 bg-emerald-500/10 rounded-lg w-fit mb-4 group-hover:bg-emerald-500/20 transition-colors">
                      <Zap size={20} className="text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-medium text-purple-500 mb-1">Quick Start</h3>
                    <p className="text-xs text-zinc-500">A 2-minute guide to your first AI presentation.</p>
                  </button>
                </div>

                <div className="bg-[#131316] border border-zinc-800 rounded-2xl p-8">
                  <h3 className="text-lg font-medium text-purple-500 mb-6">Send Feedback</h3>
                  <div className="space-y-4">
                    <textarea
                      placeholder="What can we improve?"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-purple-500 resize-none h-32 focus:border-indigo-500/50 outline-none transition-colors"
                    />
                    <button
                      onClick={() => setToast({ message: 'Feedback sent! Thank you.', type: 'success' })}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-purple-500 rounded-xl text-sm font-medium transition-all"
                    >
                      Submit Feedback
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeView === 'privacy' && (
              <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in duration-500">
                <header className="border-b border-zinc-800 pb-8">
                  <h1 className="text-4xl font-bold text-purple-500 mb-4">Privacy Policy</h1>
                  <p className="text-zinc-500">Last updated: {new Date().toLocaleDateString()}</p>
                </header>

                <div className="prose prose-invert max-w-none space-y-8">
                  <section>
                    <h2 className="text-xl font-semibold text-purple-500 mb-4">Local-First Philosophy</h2>
                    <p className="text-zinc-400 leading-relaxed">
                      Visualize AI is built with a "Privacy by Design" approach. Your data, prompts, and generated documents are
                      stored exclusively within your browser's local storage and IndexedDB. We do not maintain any cloud databases
                      for user content.
                    </p>
                  </section>

                  <section className="bg-indigo-500/5 p-6 rounded-2xl border border-indigo-500/10">
                    <h2 className="text-xl font-semibold text-purple-500 mb-4">Key Encryption</h2>
                    <p className="text-zinc-400 leading-relaxed">
                      Sensitive information, such as your Gemini API keys, is encrypted using AES (Advanced Encryption Standard)
                      before being stored globally on your machine. The encryption key is unique to your browser instance.
                    </p>
                  </section>
                </div>
              </div>
            )}

            {activeView === 'terms' && (
              <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in duration-500">
                <header className="border-b border-zinc-800 pb-8">
                  <h1 className="text-4xl font-bold text-purple-500 mb-4">Terms of Service</h1>
                  <p className="text-zinc-500">Last updated: {new Date().toLocaleDateString()}</p>
                </header>

                <div className="prose prose-invert max-w-none space-y-8">
                  <section>
                    <h2 className="text-xl font-semibold text-purple-500 mb-4">BYOK Compliance</h2>
                    <p className="text-zinc-400 leading-relaxed">
                      As a user of Visualize AI (Community Edition), you are responsible for providing your own API keys.
                      You must adhere to the usage policies set forth by your AI providers (Google, OpenAI, etc.).
                    </p>
                  </section>
                </div>
              </div>
            )}

          </div>
          )}
        </div>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        brandTokens={brandTokens}
        onUpdateBrand={setBrandTokens}
      />

      <WelcomeModal
        isOpen={isWelcomeOpen}
        onSave={(userData) => {
          const user = authService.signup(userData);
          setCurrentUser(user);
          setIsWelcomeOpen(false);
          setToast({ message: `Welcome, ${user.name}! Ready to visualize.`, type: 'success' });
        }}
      />

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => {
          authService.logout();
          window.location.reload();
        }}
      />

      <DeleteConfirmationModal
        isOpen={deleteModalConfig.isOpen}
        title={deleteModalConfig.title}
        message={deleteModalConfig.message}
        onClose={() => setDeleteModalConfig({ ...deleteModalConfig, isOpen: false })}
        onConfirm={confirmDelete}
      />

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
