import React, { useState } from 'react';
import { Send, Settings, Palette, Eye } from 'lucide-react';
import '../styles/Editor.css';

const Editor = ({ onGenerate, isGenerating, onOpenSettings }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isGenerating) {
      onGenerate(prompt);
    }
  };

  return (
    <div className="editor-root">
      <div className="editor-header">
        <h2>What would you like to create today?</h2>
        <p>AI-powered presentations and documents, styled to your brand.</p>
      </div>

      <form className="prompt-container" onSubmit={handleSubmit}>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Create a 5-slide presentation about Antigravity Propulsion systems for a board meeting..."
          className="prompt-input"
          disabled={isGenerating}
        />
        <button type="submit" className="generate-btn" disabled={isGenerating}>
          <Send size={18} />
          <span>{isGenerating ? 'Generating...' : 'Generate'}</span>
        </button>
      </form>

      <div className="editor-actions">
        <button className="icon-btn" onClick={onOpenSettings}><Settings size={20} /> Settings</button>
        <button className="icon-btn"><Palette size={20} /> Templates</button>
        <button className="icon-btn"><Eye size={20} /> Preview</button>
      </div>
    </div>
  );
};

export default Editor;
