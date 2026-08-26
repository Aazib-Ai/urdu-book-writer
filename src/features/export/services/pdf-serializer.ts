import { PageScene } from '../../../domain/pagination/page-scene';
import { PageBorderStyle, generateBorderVectors } from '../../../domain/pagination/page-borders';
import { formatPageNumber, PageNumberStyle, PageNumberDecoration } from '../../../utils/numerals';

export interface PdfExportOptions {
  quality: 'press' | 'digital';
  colorSpace: 'cmyk' | 'rgb';
  includeBleed: boolean;
  includeTrimMarks: boolean;
  borderStyle?: PageBorderStyle;
  borderColor?: string;
  pageNumberStyle?: PageNumberStyle;
  pageNumberDecoration?: PageNumberDecoration;
}

/**
 * Handles the low-level PDF structure and serialization.
 * Keeps track of object numbers, cross-reference table, and PDF syntax.
 */
export class PdfSerializer {
  private objects: Record<number, string> = {};
  private objectOffsets: Record<number, number> = {};
  private nextObjectId = 1;
  private pages: number[] = [];

  private currentOffset = 0;
  private output: string[] = [];

  constructor(private options: PdfExportOptions) {}

  private writeLine(line: string) {
    this.output.push(line);
    this.currentOffset += new TextEncoder().encode(line).length + 1; // +1 for newline
  }

  private writeObject(content: string): number {
    const id = this.nextObjectId++;
    this.objectOffsets[id] = this.currentOffset;
    this.writeLine(`${id} 0 obj`);
    this.writeLine(content);
    this.writeLine('endobj');
    return id;
  }

  public serialize(scenes: PageScene[]): Uint8Array {
    this.writeLine('%PDF-1.6');
    this.writeLine('%âãÏÓ'); // Binary marker

    const rootId = this.nextObjectId++; // We'll write this later

    // Process Fonts and Images here (standard base fonts for PDF)
    const fontDictId = this.writeObject(
      `<< /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> /F_Nastaliq << /Type /Font /Subtype /TrueType /BaseFont /Nastaliq >> /F_Amiri << /Type /Font /Subtype /TrueType /BaseFont /Amiri >> >>`,
    );

    // Process Pages
    for (const scene of scenes) {
      const contentId = this.serializePageContent(scene);
      const box = this.options.includeBleed ? scene.bleedBox : scene.trimBox;

      const pageId = this.writeObject(`<<
  /Type /Page
  /Parent 1000 0 R
  /MediaBox [0 0 ${box.width} ${box.height}]
  /TrimBox [0 0 ${scene.trimBox.width} ${scene.trimBox.height}]
  /BleedBox [0 0 ${scene.bleedBox.width} ${scene.bleedBox.height}]
  /Resources << /Font ${fontDictId} 0 R >>
  /Contents ${contentId} 0 R
>>`);
      this.pages.push(pageId);
    }

    const pagesId = 1000;
    this.objectOffsets[pagesId] = this.currentOffset;
    this.writeLine(`${pagesId} 0 obj`);
    this.writeLine(`<<
  /Type /Pages
  /Kids [${this.pages.map((id) => `${id} 0 R`).join(' ')}]
  /Count ${this.pages.length}
>>`);
    this.writeLine('endobj');

    // Root Catalog
    this.objectOffsets[rootId] = this.currentOffset;
    this.writeLine(`${rootId} 0 obj`);
    this.writeLine(`<<
  /Type /Catalog
  /Pages ${pagesId} 0 R
>>`);
    this.writeLine('endobj');

    // XRef table
    const xrefOffset = this.currentOffset;
    this.writeLine('xref');
    this.writeLine(`0 ${this.nextObjectId}`);
    this.writeLine('0000000000 65535 f ');
    for (let i = 1; i < this.nextObjectId; i++) {
      if (i === pagesId && !this.objectOffsets[i]) {
        this.writeLine('0000000000 65535 f ');
        continue;
      }
      const offset = this.objectOffsets[i] || 0;
      this.writeLine(`${offset.toString().padStart(10, '0')} 00000 n `);
    }

    // Trailer
    this.writeLine('trailer');
    this.writeLine(`<<
  /Size ${this.nextObjectId}
  /Root ${rootId} 0 R
>>`);
    this.writeLine('startxref');
    this.writeLine(xrefOffset.toString());
    this.writeLine('%%EOF');

    const finalString = this.output.join('\n');
    return new TextEncoder().encode(finalString);
  }

  private serializePageContent(scene: PageScene): number {
    let stream = '';

    // 1. Render border vectors if requested
    const borderStyle = this.options.borderStyle || scene.borderStyle;
    if (borderStyle && borderStyle !== 'none') {
      const borderVectors = generateBorderVectors(borderStyle, scene.trimBox);
      for (const line of borderVectors.lines) {
        const y1 = scene.trimBox.height - line.y1;
        const y2 = scene.trimBox.height - line.y2;
        stream += `${line.width} w\n${line.x1} ${y1} m\n${line.x2} ${y2} l\nS\n`;
      }
      for (const shape of borderVectors.shapes) {
        const cy = scene.trimBox.height - shape.cy;
        const r = shape.radius;
        // Vector circle approximation using 4 cubic beziers (k = 0.5522847498)
        const k = 0.5522847498 * r;
        stream += `${shape.strokeWidth || 1} w\n`;
        stream += `${shape.cx} ${cy + r} m\n`;
        stream += `${shape.cx + k} ${cy + r} ${shape.cx + r} ${cy + k} ${shape.cx + r} ${cy} c\n`;
        stream += `${shape.cx + r} ${cy - k} ${shape.cx + k} ${cy - r} ${shape.cx} ${cy - r} c\n`;
        stream += `${shape.cx - k} ${cy - r} ${shape.cx - r} ${cy - k} ${shape.cx - r} ${cy} c\n`;
        stream += `${shape.cx - r} ${cy + k} ${shape.cx - k} ${cy + r} ${shape.cx} ${cy + r} c\n`;
        stream += `S\n`;
      }
    }

    // 2. Render page elements
    for (const el of scene.elements) {
      if (el.type === 'TextRun') {
        const y = scene.trimBox.height - el.y; // PDF origin is bottom-left
        const fontKey = this.getFontKey(el.fontFamily);
        stream += `BT\n/${fontKey} ${el.fontSize} Tf\n${el.x} ${y} Td\n(${this.escapePdfString(el.text)}) Tj\nET\n`;
      } else if (el.type === 'Line') {
        stream += `${el.thickness || 1} w\n${el.x1} ${scene.trimBox.height - el.y1} m\n${el.x2} ${scene.trimBox.height - el.y2} l\nS\n`;
      } else if (el.type === 'HeaderFooter') {
        const y = scene.trimBox.height - el.y;
        const fontSize = el.fontSize || 10;
        const fontKey = this.getFontKey((el as any).fontFamily);
        stream += `BT\n/${fontKey} ${fontSize} Tf\n${el.x} ${y} Td\n(${this.escapePdfString(el.content)}) Tj\nET\n`;
      } else if (el.type === 'PageNumber') {
        const y = scene.trimBox.height - el.y;
        const fontSize = el.fontSize || 10;
        const fontKey = this.getFontKey((el as any).fontFamily);
        const numStyle = el.numberStyle || this.options.pageNumberStyle || 'urdu';
        const numDecor = el.decoration || this.options.pageNumberDecoration || 'parentheses';
        const numStr = formatPageNumber(el.number, numStyle, numDecor);
        stream += `BT\n/${fontKey} ${fontSize} Tf\n${el.x} ${y} Td\n(${this.escapePdfString(numStr)}) Tj\nET\n`;
      }
    }

    const streamByteLength = new TextEncoder().encode(stream).length;
    return this.writeObject(`<< /Length ${streamByteLength} >>\nstream\n${stream}\nendstream`);
  }

  private getFontKey(fontFamily?: string): string {
    if (!fontFamily) return 'F1';
    const lower = fontFamily.toLowerCase();
    if (lower.includes('nastaliq')) return 'F_Nastaliq';
    if (lower.includes('amiri')) return 'F_Amiri';
    return 'F1';
  }

  private escapePdfString(str: string): string {
    return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }
}

