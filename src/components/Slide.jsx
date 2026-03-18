import * as Icons from 'lucide-react';
import { renderMarkdown } from '../utils/markdown-parser';

const Slide = ({ data, styles }) => {
  const IconComponent = Icons[data.icon?.charAt(0).toUpperCase() + data.icon?.slice(1)] || Icons.Layout;

  const renderContent = () => {
    switch (data.layoutType) {
      case 'intro':
        return (
          <div className="slide-content-intro">
            <div className="slide-icon-wrapper">
              <IconComponent size={48} className="text-primary" />
            </div>
            <h1 className="slide-title-large">{renderMarkdown(data.title)}</h1>
            <div className="slide-brand-accent" style={{ backgroundColor: 'var(--primary-color)' }} />
            {data.subtitle && <p className="slide-subtitle">{renderMarkdown(data.subtitle)}</p>}
          </div>
        );
      case 'comparison':
        return (
          <div className="slide-content-comparison">
            <h3 className="slide-title">{renderMarkdown(data.title)}</h3>
            <div className="comparison-grid">
              {Array.isArray(data.content) && data.content.map((item, idx) => (
                <div key={idx} className="comparison-item">
                  <span className="comparison-label">{idx === 0 ? 'Current State' : 'Visualize Proposed'}</span>
                  <p>{renderMarkdown(item)}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'quote':
        return (
          <div className="slide-content-quote">
            <Icons.Quote size={32} className="quote-icon" />
            <p className="quote-text">{renderMarkdown(Array.isArray(data.content) ? data.content[0] : data.content)}</p>
            <h4 className="quote-author">— {renderMarkdown(data.title)}</h4>
          </div>
        );
      case 'cta':
        return (
          <div className="slide-content-cta">
            <h2 className="slide-title">{renderMarkdown(data.title)}</h2>
            <p className="cta-description">{renderMarkdown(Array.isArray(data.content) ? data.content[0] : data.content)}</p>
            <button className="cta-button">Get Started</button>
          </div>
        );
      case 'website':
        let siteData = { html: '', css: '' };
        try {
          const contentStr = Array.isArray(data.content) ? data.content[0] : data.content;
          siteData = typeof contentStr === 'string' ? JSON.parse(contentStr) : contentStr;
        } catch (e) {
          siteData = { html: Array.isArray(data.content) ? data.content[0] : (data.content || ''), css: '' };
        }
        return (
          <div className="slide-content-website">
            <h3 className="slide-title" style={{ marginBottom: '1.5rem' }}>{renderMarkdown(data.title)}</h3>
            <div className="browser-frame">
              <div className="browser-header">
                <div className="browser-dot red" />
                <div className="browser-dot yellow" />
                <div className="browser-dot green" />
                <div className="browser-address">https://{data.title.toLowerCase().replace(/\s+/g, '-')}.visualize.ai</div>
              </div>
              <div className="website-preview-container">
                <style>{siteData.css}</style>
                <div dangerouslySetInnerHTML={{ __html: siteData.html }} />
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="slide-content-bullets">
            <h3 className="slide-title">{renderMarkdown(data.title)}</h3>
            {data.subtitle && <p className="slide-subtitle-small">{renderMarkdown(data.subtitle)}</p>}
            <ul className="bullet-list">
              {Array.isArray(data.content) ? (
                data.content.map((item, idx) => (
                  <li key={idx} className="bullet-item">
                    <div className="bullet-dot" />
                    <span>{renderMarkdown(item)}</span>
                  </li>
                ))
              ) : (
                <li className="bullet-item">
                  <div className="bullet-dot" />
                  <span>{renderMarkdown(data.content)}</span>
                </li>
              )}
            </ul>
          </div>
        );
    }
  };

  return (
    <div className={`slide-card layout-${data.layoutType}`} style={styles}>
      <div className="slide-glass-overlay" />
      <div className="slide-layout-indicator">
        <IconComponent size={12} />
        <span>{data.layoutType.toUpperCase()}</span>
      </div>
      <div className="slide-inner-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default Slide;
