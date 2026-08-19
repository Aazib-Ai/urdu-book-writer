import { PdfSerializer, PdfExportOptions } from '../services/pdf-serializer';
import { PageScene } from '../../../domain/pagination/page-scene';
import { Units } from '../../../domain/units';

describe('PdfSerializer', () => {
  it('should generate a valid empty PDF structure with correct boxes', () => {
    const options: PdfExportOptions = {
      quality: 'press',
      colorSpace: 'cmyk',
      includeBleed: true,
      includeTrimMarks: false,
    };
    
    const serializer = new PdfSerializer(options);
    
    const scene: PageScene = {
      pageNumber: 1,
      logicalPageNumber: 1,
      side: 'recto',
      trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(800) },
      bleedBox: { x: Units.pt(-10), y: Units.pt(-10), width: Units.pt(520), height: Units.pt(820) },
      contentArea: { x: Units.pt(50), y: Units.pt(50), width: Units.pt(400), height: Units.pt(700) },
      elements: []
    };
    
    const pdfBytes = serializer.serialize([scene]);
    const pdfString = new TextDecoder().decode(pdfBytes);
    
    // Check Header
    expect(pdfString).toContain('%PDF-1.6');
    
    // Check boxes
    expect(pdfString).toContain('/TrimBox [0 0 500 800]');
    expect(pdfString).toContain('/BleedBox [0 0 520 820]');
    
    // Check trailer and xref
    expect(pdfString).toContain('trailer');
    expect(pdfString).toContain('xref');
    expect(pdfString).toContain('%%EOF');
  });

  it('should serialize text runs correctly', () => {
    const options: PdfExportOptions = {
      quality: 'digital',
      colorSpace: 'rgb',
      includeBleed: false,
      includeTrimMarks: false,
    };
    
    const serializer = new PdfSerializer(options);
    
    const scene: PageScene = {
      pageNumber: 1,
      logicalPageNumber: 1,
      side: 'recto',
      trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(800) },
      bleedBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(800) },
      contentArea: { x: Units.pt(50), y: Units.pt(50), width: Units.pt(400), height: Units.pt(700) },
      elements: [
        {
          type: 'TextRun',
          text: 'Hello (World)',
          fontFamily: 'Helvetica',
          fontSize: Units.pt(12),
          x: Units.pt(100),
          y: Units.pt(200), // PDF origin bottom-left conversion -> 800 - 200 = 600
          direction: 'ltr'
        }
      ]
    };
    
    const pdfBytes = serializer.serialize([scene]);
    const pdfString = new TextDecoder().decode(pdfBytes);
    
    // Text operator check
    expect(pdfString).toContain('BT');
    expect(pdfString).toContain('ET');
    // Escape check
    expect(pdfString).toContain('(Hello \\(World\\)) Tj');
    // Origin check
    expect(pdfString).toContain('100 600 Td');
  });
});
