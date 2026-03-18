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
