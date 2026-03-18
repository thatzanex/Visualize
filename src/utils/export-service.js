/**
 * Service to handle exporting presentation slides to PDF.
 */
export const exportToPdf = async (containerId, fileName = 'presentation.pdf') => {
  const container = document.getElementById(containerId);
  if (!container) return;

  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF('l', 'mm', 'a4'); // landscape, millimeters, A4
  const slides = container.querySelectorAll('.slide-card');
  
  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const canvas = await html2canvas(slide, {
      scale: 2, // Higher resolution
      backgroundColor: null,
      useCORS: true
    });
    
    const imgData = canvas.toDataURL('image/png');
    
    // Calculate dimensions to fit A4
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    if (i > 0) pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  }

  pdf.save(fileName);
};
