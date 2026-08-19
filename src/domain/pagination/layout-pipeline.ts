import { ContentDocument, ContentBlock, TextRun } from '../content';
import { StyleSheet, ParagraphStyle } from '../styles';
import { PageConfiguration } from '../page-config';
import { Points, Units } from '../units';
import { PageScene, PageElement, BoundingBox } from './page-scene';
import { resolveParagraphStyle } from '../styles/cascade';

export interface ShapedRun {
  text: string;
  width: Points;
  height: Points;
  direction: 'rtl' | 'ltr';
  fontFamily: string;
  fontSize: Points;
  color?: string;
  // More accurate metrics for real shaper
}

export interface TextShaper {
  shapeText(run: TextRun, paragraphStyle: ParagraphStyle): ShapedRun[];
}

/**
 * Mock text shaper for initial implementation.
 * Estimates widths based on font size and character count.
 */
export class MockTextShaper implements TextShaper {
  shapeText(run: TextRun, paragraphStyle: ParagraphStyle): ShapedRun[] {
    // Basic approximation: 1 char = 0.5em width
    const fontSize = paragraphStyle.fontSize ? Units.pt(paragraphStyle.fontSize) : Units.pt(12);
    const fontFamily = paragraphStyle.fontFamily || 'Nastaliq';
    const direction = paragraphStyle.direction || 'rtl';
    const width = Units.pt(run.text.length * (fontSize * 0.5));
    
    return [
      {
        text: run.text,
        width,
        height: Units.pt(fontSize * 1.5),
        direction,
        fontFamily,
        fontSize,
        color: paragraphStyle.textColor
      }
    ];
  }
}

export interface LineFrame {
  runs: ShapedRun[];
  width: Points;
  height: Points;
}

export interface ParagraphFrame {
  block: ContentBlock;
  blockId: string;
  lines: LineFrame[];
  width: Points;
  height: Points;
  style: ParagraphStyle;
}

export interface FurnitureServices {
  generateHeaderFooter?: (page: PageScene) => PageElement[];
  calculateFootnotesHeight?: (footnotes: import('../content').FootnoteDefinition[], width: Points) => Points;
  placeFootnotes?: (page: PageScene, footnotes: import('../content').FootnoteDefinition[], bottomY: Points, width: Points, isRtl: boolean) => void;
  generateToc?: () => PageScene[];
}

export class LayoutPipeline {
  constructor(
    private shaper: TextShaper,
    private config: PageConfiguration,
    private styleSheet: StyleSheet,
    private furnitureServices?: FurnitureServices
  ) {}

  /**
   * Executes the full layout pipeline to generate PageScenes from a ContentDocument.
   */
  public layoutDocument(doc: ContentDocument): PageScene[] {
    // 1. Resolve Styles & 2. Shape Text
    const shapedBlocks = this.shapeDocument(doc);
    
    // 3. Line Breaking & 4. Paragraph Layout
    const contentWidth = Units.pt(this.config.trimWidth - this.config.marginInner - this.config.marginOuter);
    const paragraphFrames = this.layoutParagraphs(shapedBlocks, contentWidth);
    
    // 5. Page Breaking
    const contentHeight = Units.pt(this.config.trimHeight - this.config.marginTop - this.config.marginBottom);
    const pages = this.paginate(paragraphFrames, contentHeight);
    
    // 6. Content Area Positioning & 7. Furniture & 8. Bleed
    return this.finalizePages(pages);
  }

  private shapeDocument(doc: ContentDocument) {
    return doc.blocks.map(block => {
      let resolvedStyle: ParagraphStyle = {};
      if (block.type === 'Paragraph' || block.type === 'Heading') {
         resolvedStyle = resolveParagraphStyle(block.paragraphStyleId, this.styleSheet, block.localParagraphOverrides);
      }
      return {
        block,
        style: resolvedStyle,
        runs: (block.type === 'Paragraph' || block.type === 'Heading') 
          ? this.shaper.shapeText(block.textRun, resolvedStyle)
          : []
      };
    });
  }

  private layoutParagraphs(
    shapedBlocks: { block: ContentBlock; style: ParagraphStyle; runs: ShapedRun[] }[], 
    width: Points
  ): ParagraphFrame[] {
    const frames: ParagraphFrame[] = [];
    for (const { block, style, runs } of shapedBlocks) {
      if (block.type === 'PageBreak') {
        frames.push({ blockId: block.id, block, lines: [], width: Units.pt(0), height: Units.pt(0), style: { keepWithNext: true, _isPageBreak: true } as unknown as ParagraphStyle });
        continue;
      }
      if (block.type === 'Image') {
        const imgWidth = block.widthPoints ? Units.pt(block.widthPoints) : width;
        const imgHeight = block.heightPoints ? Units.pt(block.heightPoints) : Units.pt(imgWidth * 0.75);
        frames.push({ blockId: block.id, block, lines: [], width: imgWidth, height: imgHeight, style: { spaceBefore: 12, spaceAfter: 12 } });
        continue;
      }

      // 3. Line Breaking (Mock implementation for now)
      // Break runs into lines fitting the width
      const lines: LineFrame[] = [];
      let currentLineRuns: ShapedRun[] = [];
      let currentWidth = 0;
      let maxHeight = 0;

      for (const run of runs) {
        // Very basic mock: if run is wider than page, force it. Otherwise accumulate.
        if (currentWidth + run.width > width && currentLineRuns.length > 0) {
          lines.push({ runs: currentLineRuns, width: Units.pt(currentWidth), height: Units.pt(maxHeight) });
          currentLineRuns = [run];
          currentWidth = run.width;
          maxHeight = run.height;
        } else {
          currentLineRuns.push(run);
          currentWidth += run.width;
          maxHeight = Math.max(maxHeight, run.height);
        }
      }
      if (currentLineRuns.length > 0) {
        lines.push({ runs: currentLineRuns, width: Units.pt(currentWidth), height: Units.pt(maxHeight) });
      }

      const totalHeight = lines.reduce((sum, line) => sum + line.height, 0);
      const spaceBefore = style.spaceBefore ? Units.pt(style.spaceBefore) : Units.pt(0);
      const spaceAfter = style.spaceAfter ? Units.pt(style.spaceAfter) : Units.pt(0);

      frames.push({
        blockId: block.id,
        block,
        lines,
        width,
        height: Units.pt(totalHeight + spaceBefore + spaceAfter),
        style
      });
    }
    return frames;
  }

  private paginate(frames: ParagraphFrame[], pageHeight: Points): ParagraphFrame[][] {
    const pages: ParagraphFrame[][] = [];
    let currentPage: ParagraphFrame[] = [];
    let currentY = Units.pt(0);

    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];
      if (!frame) continue;

      if ((frame.style as unknown as { _isPageBreak?: boolean })._isPageBreak) {
        pages.push(currentPage);
        currentPage = [];
        currentY = Units.pt(0);
        continue;
      }

      // Check keepWithNext
      let neededHeight = frame.height;
      if (frame.style.keepWithNext && i + 1 < frames.length) {
         neededHeight = Units.pt(neededHeight + (frames[i + 1]?.height || 0));
      }

      // 5. Page Breaking (with widow/orphan stubs)
      if (currentY + frame.height > pageHeight && currentPage.length > 0) {
        pages.push(currentPage);
        currentPage = [frame];
        currentY = frame.height;
      } else {
        currentPage.push(frame);
        currentY = Units.pt(currentY + frame.height);
      }
    }
    if (currentPage.length > 0) {
      pages.push(currentPage);
    }
    return pages;
  }

  private finalizePages(pages: ParagraphFrame[][]): PageScene[] {
    return pages.map((pageFrames, index) => {
      const pageNumber = index + 1;
      const side = pageNumber % 2 === 0 ? 'verso' : 'recto'; // RTL: recto is odd

      const marginInner = this.config.marginInner;
      const marginOuter = this.config.marginOuter;
      const marginLeft = side === 'recto' ? marginOuter : marginInner;
      const marginRight = side === 'recto' ? marginInner : marginOuter;

      const contentArea: BoundingBox = {
        x: marginLeft,
        y: this.config.marginTop,
        width: Units.pt(this.config.trimWidth - marginLeft - marginRight),
        height: Units.pt(this.config.trimHeight - this.config.marginTop - this.config.marginBottom)
      };

      const elements: PageElement[] = [];
      let currentY = contentArea.y;

      for (const frame of pageFrames) {
        currentY = Units.pt(currentY + (frame.style.spaceBefore ? Units.pt(frame.style.spaceBefore) : 0));
        
        if (frame.block.type === 'Image') {
           elements.push({
             type: 'Image',
             x: contentArea.x,
             y: currentY,
             width: frame.width,
             height: frame.height,
             imageId: frame.block.assetId,
             cropBox: frame.block.cropBox as unknown as import('./page-scene').BoundingBox
           });
           currentY = Units.pt(currentY + frame.height);
        } else {
          for (const line of frame.lines) {
             let currentX = contentArea.x; // naive LTR layout for now, RTL requires specific placement
             // If RTL, we should start from contentArea.x + contentArea.width and subtract widths.
             let isRtl = frame.style.direction === 'rtl';
             let rx = Units.pt(isRtl ? contentArea.x + contentArea.width : contentArea.x);

              for (const run of line.runs) {
               if (isRtl) {
                 rx = (rx - run.width) as Points;
               }
               elements.push({
                 type: 'TextRun',
                 x: isRtl ? rx : currentX,
                 y: currentY, // usually baseline, keeping simple
                 text: run.text,
                 fontFamily: run.fontFamily,
                 fontSize: run.fontSize,
                 color: run.color,
                 direction: run.direction
               });
               if (!isRtl) {
                 currentX = Units.pt(currentX + run.width);
               }
             }
             currentY = Units.pt(currentY + line.height);
          }
        }

        currentY = Units.pt(currentY + (frame.style.spaceAfter ? Units.pt(frame.style.spaceAfter) : 0));
      }

      // Page number handling (Eastern Arabic logic can go here)

      const pageScene: PageScene = {
        pageNumber,
        logicalPageNumber: pageNumber,
        side,
        trimBox: { x: Units.pt(0), y: Units.pt(0), width: this.config.trimWidth, height: this.config.trimHeight },
        bleedBox: { 
          x: -this.config.bleed as Points, 
          y: -this.config.bleed as Points, 
          width: Units.pt(this.config.trimWidth + this.config.bleed * 2), 
          height: Units.pt(this.config.trimHeight + this.config.bleed * 2) 
        },
        contentArea,
        elements
      };

      if (this.furnitureServices?.generateHeaderFooter) {
        const furnitureElements = this.furnitureServices.generateHeaderFooter(pageScene);
        pageScene.elements.push(...furnitureElements);
      }

      // Note: Footnote placement logic would ideally happen during line/paragraph layout,
      // but for MVP we assume `furnitureServices.placeFootnotes` can adjust `pageScene.elements`
      // or append the footnote blocks at the bottom of the contentArea.

      return pageScene;
    });
  }
}
