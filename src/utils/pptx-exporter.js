/**
 * Utility to export slide data to PowerPoint (.pptx)
 */
export const exportToPPTX = async (presentationTitle, slides, brandTokens) => {
  const { default: pptxgen } = await import('pptxgenjs');
  let pptx = new pptxgen();
  pptx.title = presentationTitle;

  const primaryColor = brandTokens.primaryColor.replace('#', '');
  const secondaryColor = brandTokens.secondaryColor.replace('#', '');
  const surfaceColor = (brandTokens.surfaceColor || '#131316').replace('#', '');

  const parseMarkdown = (text, baseOptions = {}) => {
    if (typeof text !== 'string') return [{ text: String(text || ''), options: baseOptions }];
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map(part => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return { text: part.slice(2, -2), options: { ...baseOptions, bold: true } };
      }
      return { text: part, options: baseOptions };
    });
  };

  slides.forEach((slideData) => {
    let slide = pptx.addSlide();
    
    // Set background color based on brand surface
    slide.background = { color: surfaceColor };

    switch (slideData.layoutType) {
      case 'intro':
        slide.addText(parseMarkdown(slideData.title, {
          align: 'center',
          fontSize: 44,
          color: 'FFFFFF'
        }), {
          x: 0,
          y: '35%',
          w: '100%'
        });
        if (slideData.subtitle) {
          slide.addText(parseMarkdown(slideData.subtitle, {
            align: 'center',
            fontSize: 20,
            color: '888888'
          }), {
            x: 0,
            y: '55%',
            w: '100%'
          });
        }
        // Accent bar
        slide.addShape(pptx.ShapeType.rect, {
          x: '40%',
          y: '50%',
          w: '20%',
          h: 0.05,
          fill: { color: primaryColor }
        });
        break;

      case 'bullets':
        slide.addText(parseMarkdown(slideData.title, {
          fontSize: 32,
          color: primaryColor
        }), {
          x: 0.5,
          y: 0.5,
          w: '90%'
        });
        if (slideData.subtitle) {
            slide.addText(parseMarkdown(slideData.subtitle, {
              fontSize: 14,
              color: '888888'
            }), {
              x: 0.5,
              y: 1.1,
              w: '90%'
            });
        }
        
        const bulletPoints = (Array.isArray(slideData.content) ? slideData.content : [slideData.content || ""])
          .flatMap(text => {
            const parsed = parseMarkdown(text, { fontSize: 18, color: 'FFFFFF' });
            // Add bullet property to the first segment of each line
            if (parsed.length > 0) parsed[0].options = { ...parsed[0].options, bullet: true };
            return [...parsed, { text: '\n' }];
          });

        slide.addText(bulletPoints, {
            x: 0.5,
            y: 1.8,
            w: '90%',
            h: '70%',
            valign: 'top'
          }
        );
        break;

      case 'comparison':
        slide.addText(parseMarkdown(slideData.title, {
            align: 'center',
            fontSize: 28,
            color: 'FFFFFF'
        }), {
            x: 0,
            y: 0.5,
            w: '100%'
        });
        const comp0 = Array.isArray(slideData.content) ? slideData.content[0] : (slideData.content || "");
        const comp1 = Array.isArray(slideData.content) ? slideData.content[1] : "";

        // Left shadow box
        slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.5, w: 4.25, h: 3.5, fill: { color: '2D2D2D' } });
        slide.addText("CURRENT", { x: 0.5, y: 1.7, w: 4.25, align: 'center', fontSize: 12, bold: true, color: primaryColor });
        slide.addText(parseMarkdown(comp0, { fontSize: 16, color: 'CCCCCC' }), { x: 0.7, y: 2.2, w: 3.8 });

        // Right shadow box
        slide.addShape(pptx.ShapeType.rect, { x: 5.25, y: 1.5, w: 4.25, h: 3.5, fill: { color: '2D2D2D' } });
        slide.addText("PROPOSED", { x: 5.25, y: 1.7, w: 4.25, align: 'center', fontSize: 12, bold: true, color: secondaryColor });
        slide.addText(parseMarkdown(comp1, { fontSize: 16, color: 'CCCCCC' }), { x: 5.45, y: 2.2, w: 3.8 });
        break;

      case 'quote':
        slide.addText('"', { x: 0, y: '25%', w: '100%', align: 'center', fontSize: 80, color: primaryColor, opacity: 0.3 });
        const quoteText = Array.isArray(slideData.content) ? slideData.content[0] : (slideData.content || "");
        slide.addText(parseMarkdown(quoteText, {
            align: 'center',
            fontSize: 24,
            italic: true,
            color: 'FFFFFF'
        }), {
            x: 1,
            y: '40%',
            w: 8
        });
        slide.addText(parseMarkdown(`— ${slideData.title}`, {
            align: 'center',
            fontSize: 18,
            color: 'FFFFFF'
        }), {
            x: 0,
            y: '70%',
            w: '100%'
        });
        break;

      case 'cta':
        slide.addText(parseMarkdown(slideData.title, {
            align: 'center',
            fontSize: 36,
            color: 'FFFFFF'
        }), {
            x: 0,
            y: '35%',
            w: '100%'
        });
        const ctaText = Array.isArray(slideData.content) ? slideData.content[0] : (slideData.content || "");
        slide.addText(parseMarkdown(ctaText, {
            align: 'center',
            fontSize: 18,
            color: '888888'
        }), {
            x: 0,
            y: '50%',
            w: '100%'
        });
        slide.addShape(pptx.ShapeType.rect, {
            x: '40%',
            y: '65%',
            w: '20%',
            h: 0.6,
            fill: { color: 'FFFFFF' },
            rectRadius: 0.2
        });
        slide.addText("GET STARTED", {
            x: '40%',
            y: '65%',
            w: '20%',
            h: 0.6,
            align: 'center',
            fontSize: 14,
            bold: true,
            color: '000000'
        });
        break;

      case 'website':
        slide.addText(parseMarkdown(slideData.title, { fontSize: 24, color: primaryColor }), { x: 0.5, y: 0.5, w: '90%' });
        
        let siteHtml = "";
        try {
          const contentStr = Array.isArray(slideData.content) ? slideData.content[0] : slideData.content;
          const siteData = typeof contentStr === 'string' ? JSON.parse(contentStr) : contentStr;
          // Strip HTML tags for PPTX display
          siteHtml = (siteData.html || "").replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        } catch (e) {
          siteHtml = String(slideData.content || "");
        }

        // Browser frame representation
        slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.2, w: 9.0, h: 4.0, fill: { color: '2D2D2D' }, line: { color: '444444', width: 1 } });
        slide.addText(siteHtml, { x: 0.7, y: 1.4, w: 8.6, h: 3.6, fontSize: 14, color: 'CCCCCC', valign: 'top' });
        break;

      default:
        slide.addText(parseMarkdown(slideData.title, { fontSize: 24, color: 'FFFFFF' }), { x: 0.5, y: 0.5, w: '90%' });
        const finalContentText = Array.isArray(slideData.content) ? slideData.content.join('\n') : (slideData.content || "");
        slide.addText(parseMarkdown(finalContentText, { fontSize: 18, color: 'CCCCCC' }), { x: 0.5, y: 1.5, w: '90%' });
    }
  });

  const safeFileName = presentationTitle.replace(/[/\\?%*:|"<>]/g, '-').replace(/\s+/g, '_') || "Presentation";
  const fileName = `${safeFileName}.pptx`;
  
  // Return blob for potential upload/preview, and optionally trigger download
  const raw = await pptx.write('blob');
  const mime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const blob = raw instanceof Blob ? raw : new Blob([raw], { type: mime });
  return { blob, fileName };
};
