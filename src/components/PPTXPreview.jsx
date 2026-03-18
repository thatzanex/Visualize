import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, ExternalLink, AlertCircle } from 'lucide-react';

const PPTXPreview = ({ url, provider = 'google', className = '' }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const viewerUrl = useMemo(() => {
    if (!url) return null;
    // Use Microsoft by default, fallback or switch to Google
    return provider === 'microsoft'
      ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`
      : `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
  }, [provider, url]);

  // Ensure iframe transitions + loaders reset when URL/provider changes
  useEffect(() => {
    setLoading(true);
    setError(false);
  }, [viewerUrl]);

  // Safe early return — all hooks have been called above
  if (!url) return null;

  return (
    <div className={`w-full h-full relative group ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0b] z-20">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
          <p className="text-zinc-500 text-sm">Initializing PPTX stream...</p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0b] z-20 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-zinc-700 mb-4" />
          <h3 className="text-zinc-300 font-medium mb-2">Preview Unavailable</h3>
          <p className="text-zinc-500 text-sm mb-6">
            The remote viewer couldn't access the temporary file. This often happens with local-first documents.
          </p>
          <button 
            onClick={() => window.open(url, '_blank')}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg text-xs hover:bg-zinc-700 transition-colors"
          >
            <ExternalLink size={14} />
            Open Source File
          </button>
        </div>
      )}

      <iframe
        src={viewerUrl}
        width="100%"
        height="100%"
        frameBorder="0"
        onLoad={() => setLoading(false)}
        onError={() => { setError(true); setLoading(false); }}
        className={`w-full h-full transition-opacity duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`}
        title="PPTX Preview"
      />
      
      {/* Floating Toolbar to change provider if needed */}
      {!loading && !error && (
        <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <a 
             href={url} 
             target="_blank" 
             rel="noreferrer"
             className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-zinc-400 hover:text-purple-500 transition-colors"
             title="Download Original"
           >
             <ExternalLink size={16} />
           </a>
        </div>
      )}
    </div>
  );
};

export default PPTXPreview;
