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
      contentArea: {
        x: Units.pt(50),
        y: Units.pt(50),
        width: Units.pt(400),
        height: Units.pt(700),
      },
      elements: [],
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
      contentArea: {
        x: Units.pt(50),
        y: Units.pt(50),
        width: Units.pt(400),
        height: Units.pt(700),
      },
      elements: [
        {
          type: 'TextRun',
          text: 'Hello (World)',
          fontFamily: 'Helvetica',
          fontSize: Units.pt(12),
          x: Units.pt(100),
          y: Units.pt(200), // PDF origin bottom-left conversion -> 800 - 200 = 600
          direction: 'ltr',
        },
      ],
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

  it('should serialize Urdu and Arabic page numbers into PDF correctly', () => {
    const serializer = new PdfSerializer({
      quality: 'digital',
      colorSpace: 'rgb',
      includeBleed: false,
      includeTrimMarks: false,
      pageNumberStyle: 'urdu',
      pageNumberDecoration: 'parentheses',
    });

    const scene: PageScene = {
      pageNumber: 5,
      logicalPageNumber: 5,
      side: 'recto',
      trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(400), height: Units.pt(600) },
      bleedBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(400), height: Units.pt(600) },
      contentArea: { x: Units.pt(30), y: Units.pt(30), width: Units.pt(340), height: Units.pt(540) },
      elements: [
        {
          type: 'PageNumber',
          number: 5,
          numberStyle: 'urdu',
          decoration: 'parentheses',
          x: Units.pt(160),
          y: Units.pt(570),
          fontSize: Units.pt(11),
        },
      ],
    };

    const pdfBytes = serializer.serialize([scene]);
    const pdfString = new TextDecoder().decode(pdfBytes);

    expect(pdfString).toContain('(\\(۵\\)) Tj');
  });


  it('should serialize border lines and vectors into PDF stream', () => {
    const serializer = new PdfSerializer({
      quality: 'press',
      colorSpace: 'cmyk',
      includeBleed: true,
      includeTrimMarks: false,
      borderStyle: 'islamic-arabesque',
    });

    const scene: PageScene = {
      pageNumber: 1,
      logicalPageNumber: 1,
      side: 'recto',
      trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(400), height: Units.pt(600) },
      bleedBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(400), height: Units.pt(600) },
      contentArea: { x: Units.pt(30), y: Units.pt(30), width: Units.pt(340), height: Units.pt(540) },
      elements: [],
      borderStyle: 'islamic-arabesque',
    };

    const pdfBytes = serializer.serialize([scene]);
    const pdfString = new TextDecoder().decode(pdfBytes);

    expect(pdfString).toContain('w\n');
    expect(pdfString).toContain('m\n');
    expect(pdfString).toContain('l\nS');
  });

  it('should serialize all standard page presets accurately matching trimBox and bleedBox', () => {
    const presets = [
      { name: 'Demy 8vo', trimW: 396.85, trimH: 612.28, bleedW: 413.85, bleedH: 629.28 },
      { name: 'Crown 4to', trimW: 521.57, trimH: 703.0, bleedW: 538.57, bleedH: 720.0 },
      { name: 'Royal 8vo', trimW: 504.57, trimH: 720.0, bleedW: 521.57, bleedH: 737.0 },
      { name: 'Crown 8vo', trimW: 340.16, trimH: 521.57, bleedW: 357.16, bleedH: 538.57 },
      { name: 'A4', trimW: 595.28, trimH: 841.89, bleedW: 612.28, bleedH: 858.89 },
      { name: 'A5', trimW: 419.53, trimH: 595.28, bleedW: 436.53, bleedH: 612.28 },
    ];

    for (const preset of presets) {
      const serializerBleed = new PdfSerializer({
        quality: 'press',
        colorSpace: 'cmyk',
        includeBleed: true,
        includeTrimMarks: true,
      });

      const scene: PageScene = {
        pageNumber: 1,
        logicalPageNumber: 1,
        side: 'recto',
        trimBox: {
          x: Units.pt(0),
          y: Units.pt(0),
          width: Units.pt(preset.trimW),
          height: Units.pt(preset.trimH),
        },
        bleedBox: {
          x: Units.pt(-8.5),
          y: Units.pt(-8.5),
          width: Units.pt(preset.bleedW),
          height: Units.pt(preset.bleedH),
        },
        contentArea: {
          x: Units.pt(40),
          y: Units.pt(40),
          width: Units.pt(preset.trimW - 80),
          height: Units.pt(preset.trimH - 80),
        },
        elements: [],
      };

      const pdfBytes = serializerBleed.serialize([scene]);
      const pdfString = new TextDecoder().decode(pdfBytes);

      expect(pdfString).toContain(`/MediaBox [0 0 ${preset.bleedW} ${preset.bleedH}]`);
      expect(pdfString).toContain(`/TrimBox [0 0 ${preset.trimW} ${preset.trimH}]`);
      expect(pdfString).toContain(`/BleedBox [0 0 ${preset.bleedW} ${preset.bleedH}]`);

      // Without bleed
      const serializerNoBleed = new PdfSerializer({
        quality: 'digital',
        colorSpace: 'rgb',
        includeBleed: false,
        includeTrimMarks: false,
      });
      const pdfBytesNoBleed = serializerNoBleed.serialize([scene]);
      const pdfStringNoBleed = new TextDecoder().decode(pdfBytesNoBleed);
      expect(pdfStringNoBleed).toContain(`/MediaBox [0 0 ${preset.trimW} ${preset.trimH}]`);
    }
  });

  it('should serialize multi-line text runs and lines generated from explicit line cut-offs / breaks', () => {
    const serializer = new PdfSerializer({
      quality: 'digital',
      colorSpace: 'rgb',
      includeBleed: false,
      includeTrimMarks: false,
    });

    const pageHeight = 700;
    const scene: PageScene = {
      pageNumber: 1,
      logicalPageNumber: 1,
      side: 'recto',
      trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(pageHeight) },
      bleedBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(pageHeight) },
      contentArea: { x: Units.pt(50), y: Units.pt(50), width: Units.pt(400), height: Units.pt(600) },
      elements: [
        // Line 1 after line cut-off
        {
          type: 'TextRun',
          text: 'پہلا مصرع / سطر اول',
          fontFamily: 'Noto Nastaliq Urdu',
          fontSize: Units.pt(14),
          x: Units.pt(300),
          y: Units.pt(100),
          direction: 'rtl',
        },
        // Poetry decorative line separator
        {
          type: 'Line',
          x1: Units.pt(100),
          y1: Units.pt(120),
          x2: Units.pt(400),
          y2: Units.pt(120),
          thickness: Units.pt(1),
        },
        // Line 2 (second verse after explicit soft line cut-off)
        {
          type: 'TextRun',
          text: 'دوسرا مصرع / سطر دوم',
          fontFamily: 'Noto Nastaliq Urdu',
          fontSize: Units.pt(14),
          x: Units.pt(300),
          y: Units.pt(140),
          direction: 'rtl',
        },
      ],
    };

    const pdfBytes = serializer.serialize([scene]);
    const pdfString = new TextDecoder().decode(pdfBytes);

    // Verify coordinates transformed to PDF origin (bottom-left)
    // Line 1: y = 700 - 100 = 600
    expect(pdfString).toContain('300 600 Td');
    expect(pdfString).toContain('(پہلا مصرع / سطر اول) Tj');

    // Line element: y = 700 - 120 = 580
    expect(pdfString).toContain('1 w\n100 580 m\n400 580 l\nS');

    // Line 2: y = 700 - 140 = 560
    expect(pdfString).toContain('300 560 Td');
    expect(pdfString).toContain('(دوسرا مصرع / سطر دوم) Tj');
  });

  it('should correctly calculate stream length and byte offsets for multi-byte UTF-8 characters', () => {
    const serializer = new PdfSerializer({
      quality: 'digital',
      colorSpace: 'rgb',
      includeBleed: false,
      includeTrimMarks: false,
    });

    const scene: PageScene = {
      pageNumber: 1,
      logicalPageNumber: 1,
      side: 'recto',
      trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(700) },
      bleedBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(500), height: Units.pt(700) },
      contentArea: { x: Units.pt(50), y: Units.pt(50), width: Units.pt(400), height: Units.pt(600) },
      elements: [
        {
          type: 'TextRun',
          text: 'یہ ایک اردو جملہ ہے۔', // Multi-byte UTF-8 text
          fontFamily: 'Noto Nastaliq Urdu',
          fontSize: Units.pt(14),
          x: Units.pt(300),
          y: Units.pt(100),
          direction: 'rtl',
        },
      ],
    };

    const pdfBytes = serializer.serialize([scene]);
    const pdfString = new TextDecoder().decode(pdfBytes);

    // Verify correct font key mapping
    expect(pdfString).toContain('/F_Nastaliq 14 Tf');

    // Extract the stream and verify the /Length dictionary matches the utf8 length of the stream
    const lengthMatch = pdfString.match(/\/Length (\d+)/);
    expect(lengthMatch).toBeTruthy();

    const streamLength = parseInt(lengthMatch?.[1] || '0', 10);
    const streamContentMatch = pdfString.match(/stream\n([\s\S]*?)\nendstream/);
    expect(streamContentMatch).toBeTruthy();

    const actualStreamByteLength = new TextEncoder().encode(streamContentMatch?.[1] || '').length;
    expect(streamLength).toEqual(actualStreamByteLength);

    // Verify valid xref offsets (all offsets should be numbers)
    const xrefIndex = pdfString.indexOf('xref');
    const trailerIndex = pdfString.indexOf('trailer');
    const xrefTable = pdfString.substring(xrefIndex, trailerIndex);
    const offsetLines = xrefTable.split('\n').filter((l) => l.endsWith('n '));
    for (const line of offsetLines) {
      const offsetStr = line.split(' ')[0]?.trim() || '0';
      const offset = parseInt(offsetStr, 10);
      expect(Number.isNaN(offset)).toBe(false);
      expect(offset).toBeGreaterThan(0);
    }
  });
});
