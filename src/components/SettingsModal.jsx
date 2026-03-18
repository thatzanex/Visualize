import React, { useState, useEffect } from 'react';
import { 
  X, 
  Key, 
  ShieldCheck, 
  Settings, 
  Globe, 
  Sparkles, 
  Zap, 
  Palette,
  Layout,
  Command,
  Check
} from 'lucide-react';
import { storeKeySecurely, getSecureKey } from '../utils/encryption';
import '../styles/Settings.css';

const SettingsModal = ({ isOpen, onClose, brandTokens, onUpdateBrand }) => {
  const [activeTab, setActiveTab] = useState('keys');
  const [keys, setKeys] = useState({
    GEMINI_API_KEY: '',
    OPENAI_API_KEY: '',
    ANTHROPIC_API_KEY: ''
  });
  const [localTokens, setLocalTokens] = useState(brandTokens);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setKeys({
        GEMINI_API_KEY: getSecureKey('GEMINI_API_KEY') || '',
        OPENAI_API_KEY: getSecureKey('OPENAI_API_KEY') || '',
        ANTHROPIC_API_KEY: getSecureKey('ANTHROPIC_API_KEY') || ''
      });
      setLocalTokens(brandTokens);
    }
  }, [isOpen, brandTokens]);

  const handleSave = () => {
    Object.entries(keys).forEach(([id, val]) => {
      if (val) storeKeySecurely(id, val);
    });
    onUpdateBrand(localTokens);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content large">
        <div className="modal-header">
          <h3>
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <Settings size={20} className="text-indigo-400" />
            </div>
            Workspace Configuration
          </h3>
          <button onClick={onClose} className="close-btn"><X size={18} /></button>
        </div>
        
        <div className="settings-container">
          <aside className="settings-sidebar">
            <button 
              onClick={() => setActiveTab('keys')} 
              className={`sidebar-tab ${activeTab === 'keys' ? 'active' : ''}`}
            >
              <Key size={18} />
              AI Keys
            </button>
            <button 
              onClick={() => setActiveTab('branding')} 
              className={`sidebar-tab ${activeTab === 'branding' ? 'active' : ''}`}
            >
              <Palette size={18} />
              Branding
            </button>
            <button 
              onClick={() => setActiveTab('advanced')} 
              className={`sidebar-tab ${activeTab === 'advanced' ? 'active' : ''}`}
            >
              <Layout size={18} />
              Advanced
            </button>
          </aside>

          <main className="settings-content">
            {activeTab === 'keys' && (
              <div className="settings-section">
                <h4 className="section-title">AI Provider Keys</h4>
                <div className="input-grid">
                  <div className="input-group">
                    <label><Globe size={14} className="text-emerald-500" /> Google Gemini</label>
                    <input 
                      type="password" 
                      value={keys.GEMINI_API_KEY}
                      onChange={(e) => setKeys({...keys, GEMINI_API_KEY: e.target.value})}
                      placeholder="Paste Gemini API key..."
                      className="premium-input"
                    />
                  </div>
                  <div className="input-group">
                    <label><Sparkles size={14} className="text-indigo-500" /> OpenAI GPT-4</label>
                    <input 
                      type="password" 
                      value={keys.OPENAI_API_KEY}
                      onChange={(e) => setKeys({...keys, OPENAI_API_KEY: e.target.value})}
                      placeholder="Paste OpenAI API key..."
                      className="premium-input"
                    />
                  </div>
                  <div className="input-group">
                    <label><Zap size={14} className="text-amber-500" /> Anthropic Claude</label>
                    <input 
                      type="password" 
                      value={keys.ANTHROPIC_API_KEY}
                      onChange={(e) => setKeys({...keys, ANTHROPIC_API_KEY: e.target.value})}
                      placeholder="Paste Anthropic API key..."
                      className="premium-input"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'branding' && (
              <div className="settings-section">
                <h4 className="section-title">Visual Brand Identity</h4>
                <div className="input-grid">
                  <div className="color-picker-row">
                    <div className="input-group">
                      <label>Primary Brand Color</label>
                      <div className="premium-color-wrapper">
                        <input 
                          type="color" 
                          value={localTokens.primaryColor}
                          onChange={(e) => setLocalTokens({...localTokens, primaryColor: e.target.value})}
                        />
                        <span className="color-hex">{localTokens.primaryColor}</span>
                      </div>
                    </div>
                    <div className="input-group">
                      <label>Secondary Color</label>
                      <div className="premium-color-wrapper">
                        <input 
                          type="color" 
                          value={localTokens.secondaryColor}
                          onChange={(e) => setLocalTokens({...localTokens, secondaryColor: e.target.value})}
                        />
                        <span className="color-hex">{localTokens.secondaryColor}</span>
                      </div>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Brand Name</label>
                    <input 
                      type="text" 
                      value={localTokens.brandName || ''}
                      onChange={(e) => setLocalTokens({...localTokens, brandName: e.target.value})}
                      placeholder="Default Brand"
                      className="premium-input"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="settings-section">
                <h4 className="section-title">Workspace Experiments</h4>
                <div className="input-grid">
                  <div className="p-4 bg-indigo-500/5 rounded-xl border border-indigo-500/10 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-zinc-200">Local-First Storage</p>
                      <p className="text-xs text-zinc-500">Enable indexedDB persistence for larger datasets</p>
                    </div>
                    <div className="w-10 h-5 bg-indigo-600 rounded-full relative">
                      <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>
                  <div className="p-4 bg-zinc-900/50 rounded-xl border border-white/5 flex items-center justify-between opacity-50">
                    <div>
                      <p className="text-sm font-medium text-zinc-200">Cloud Sync (BETA)</p>
                      <p className="text-xs text-zinc-500">Sync workspace across devices</p>
                    </div>
                    <div className="w-10 h-5 bg-zinc-700 rounded-full relative">
                      <div className="absolute left-1 top-1 w-3 h-3 bg-white/50 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        <div className="modal-footer">
          <button 
            onClick={handleSave} 
            className={`apply-btn ${isSaved ? 'saved' : ''}`}
          >
            {isSaved ? (
              <><Check size={18} /> Settings Applied Successfully</>
            ) : (
              <><ShieldCheck size={18} /> Apply Changes to Workspace</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
