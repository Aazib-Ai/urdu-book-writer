import { ContentDocument, ContentBlock, TextRun } from '../content';
import { StyleSheet, ParagraphStyle } from '../styles';
import { PageConfiguration } from '../page-config';
import { Points, Units } from '../units';
import { PageScene, PageElement, BoundingBox } from './page-scene';
import { resolveParagraphStyle } from '../styles/cascade';
import { PAGE_BORDER_PRESETS } from './page-borders';

export interface ShapedRun {
  text: string;
  width: Points;
  height: Points;
  direction: 'rtl' | 'ltr';
  fontFamily: string;
  fontSize: Points;
  color?: string;
  isHardBreak?: boolean;
}

export interface TextShaper {
  shapeText(run: TextRun, paragraphStyle: ParagraphStyle): ShapedRun[];
}

/**
 * Mock text shaper for initial implementation.
 * Estimates widths based on font size and character count.
 */
export class MockTextShaper implements TextShaper {
  private measureWordWidth(word: string, fontSize: number): number {
    let width = 0;
    for (const char of word) {
      if (char === ' ') {
        width += 0.25 * fontSize;
      } else if (/[a-zA-Z]/.test(char)) {
        width += 0.48 * fontSize;
      } else if (/[0-9.,!?;:'"()[\]{}]/.test(char)) {
        width += 0.35 * fontSize;
      } else {
        // Urdu Nastaliq / Naskh script / Arabic / default
        width += 0.315 * fontSize; // average of 0.30 - 0.33
      }
    }
    return width;
  }

  shapeText(run: TextRun, paragraphStyle: ParagraphStyle): ShapedRun[] {
    const fontSize = paragraphStyle.fontSize ? Units.pt(paragraphStyle.fontSize) : Units.pt(12);
    const fontFamily = paragraphStyle.fontFamily || 'Nastaliq';
    const direction = paragraphStyle.direction || 'rtl';
    
    // Split by newlines or whitespaces, or non-whitespaces
    const tokens = run.text.match(/(\n|\s+|[^\s\n]+)/g) || [];
    const shapedRuns: ShapedRun[] = [];

    for (const token of tokens) {
      if (token === '\n') {
        shapedRuns.push({
          text: '',
          width: Units.pt(0),
          height: Units.pt(fontSize * 1.5),
          direction,
          fontFamily,
          fontSize,
          color: paragraphStyle.textColor,
          isHardBreak: true,
        });
      } else {
        shapedRuns.push({
          text: token,
          width: Units.pt(this.measureWordWidth(token, fontSize)),
          height: Units.pt(fontSize * 1.5),
          direction,
          fontFamily,
          fontSize,
          color: paragraphStyle.textColor,
        });
      }
    }
    return shapedRuns;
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
  calculateFootnotesHeight?: (
    footnotes: import('../content').FootnoteDefinition[],
    width: Points,
  ) => Points;
  placeFootnotes?: (
    page: PageScene,
    footnotes: import('../content').FootnoteDefinition[],
    bottomY: Points,
    width: Points,
    isRtl: boolean,
  ) => void;
  generateToc?: () => PageScene[];
}

export interface LayoutPipelineOptions {
  appearance?: import('./page-appearance').PageAppearanceConfig;
}


export class LayoutPipeline {
  constructor(
    private shaper: TextShaper,
    private config: PageConfiguration,
    private styleSheet: StyleSheet,
    private furnitureServices?: FurnitureServices,
    private options?: LayoutPipelineOptions,
  ) {}

  /**
   * Executes the full layout pipeline to generate PageScenes from a ContentDocument.
   */
  public layoutDocument(doc: ContentDocument, startingPageNumber: number = 1): PageScene[] {
    if (!doc.blocks || doc.blocks.length === 0) {
      return [];
    }

    // 1. Resolve Styles & 2. Shape Text
    const shapedBlocks = this.shapeDocument(doc);

    // 3. Line Breaking & 4. Paragraph Layout
    // The width calculation here does not know about borders yet, so we will pass
    // the generic content width. However, if there are borders, this should ideally
    // be adjusted before line breaking.
    let contentWidth = Units.pt(
      this.config.trimWidth - this.config.marginInner - this.config.marginOuter,
    );
    const appearance = this.options?.appearance;
    if (appearance?.borderStyle && appearance.borderStyle !== 'none') {
      const borderPreset = PAGE_BORDER_PRESETS.find((p) => p.id === appearance.borderStyle);
      const borderMargin = borderPreset?.outerMarginPoints || 20;
      // Recalculate content width to account for border insets
      const minLeftInset = Units.pt(borderMargin + 18);
      const minRightInset = Units.pt(borderMargin + 18);
      
      const leftInset = Math.max(this.config.marginInner, minLeftInset);
      const rightInset = Math.max(this.config.marginOuter, minRightInset);
      contentWidth = Units.pt(this.config.trimWidth - leftInset - rightInset);
    }
    
    const paragraphFrames = this.layoutParagraphs(shapedBlocks, contentWidth);

    // 5. Page Breaking
    let contentHeight = Units.pt(
      this.config.trimHeight - this.config.marginTop - this.config.marginBottom,
    );
    if (appearance?.borderStyle && appearance.borderStyle !== 'none') {
      const borderPreset = PAGE_BORDER_PRESETS.find((p) => p.id === appearance.borderStyle);
      const borderMargin = borderPreset?.outerMarginPoints || 20;
      const minTopInset = Units.pt(borderMargin + 18);
      const minBottomInset = Units.pt(borderMargin + 18);
      
      const topInset = Math.max(this.config.marginTop, minTopInset);
      const bottomInset = Math.max(this.config.marginBottom, minBottomInset);
      contentHeight = Units.pt(this.config.trimHeight - topInset - bottomInset);
    }
    
    const pages = this.paginate(paragraphFrames, contentHeight);
    const nonEmptyPages = pages.filter((p) => p.length > 0);

    // 6. Content Area Positioning & 7. Furniture & 8. Bleed
    return this.finalizePages(
      nonEmptyPages.length > 0 ? nonEmptyPages : [[]],
      startingPageNumber,
    );
  }

  private shapeDocument(doc: ContentDocument) {
    return doc.blocks.map((block) => {
      let resolvedStyle: ParagraphStyle = {};
      if (block.type === 'Paragraph' || block.type === 'Heading') {
        resolvedStyle = resolveParagraphStyle(
          block.paragraphStyleId,
          this.styleSheet,
          block.localParagraphOverrides,
        );
      }
      return {
        block,
        style: resolvedStyle,
        runs:
          block.type === 'Paragraph' || block.type === 'Heading'
            ? this.shaper.shapeText(block.textRun, resolvedStyle)
            : [],
      };
    });
  }

  private layoutParagraphs(
    shapedBlocks: { block: ContentBlock; style: ParagraphStyle; runs: ShapedRun[] }[],
    width: Points,
  ): ParagraphFrame[] {
    const frames: ParagraphFrame[] = [];
    for (const { block, style, runs } of shapedBlocks) {
      if (block.type === 'PageBreak') {
        frames.push({
          blockId: block.id,
          block,
          lines: [],
          width: Units.pt(0),
          height: Units.pt(0),
          style: { keepWithNext: true, _isPageBreak: true } as unknown as ParagraphStyle,
        });
        continue;
      }
      if (block.type === 'Image') {
        const imgWidth = block.widthPoints ? Units.pt(block.widthPoints) : width;
        const imgHeight = block.heightPoints
          ? Units.pt(block.heightPoints)
          : Units.pt(imgWidth * 0.75);
        frames.push({
          blockId: block.id,
          block,
          lines: [],
          width: imgWidth,
          height: imgHeight,
          style: { spaceBefore: 12, spaceAfter: 12 },
        });
        continue;
      }

      // 3. Line Breaking
      // Break runs into lines fitting the width
      const lines: LineFrame[] = [];
      let currentLineRuns: ShapedRun[] = [];
      let currentWidth = 0;
      let maxHeight = 0;

      for (const run of runs) {
        if (run.isHardBreak) {
          lines.push({
            runs: currentLineRuns,
            width: Units.pt(currentWidth),
            height: Units.pt(maxHeight || (style.fontSize ? style.fontSize * 1.5 : 18)),
          });
          currentLineRuns = [];
          currentWidth = 0;
          maxHeight = 0;
          continue;
        }
        
        let runWidth = run.width > width ? width : run.width;
        if (currentWidth + runWidth > width && currentLineRuns.length > 0) {
          lines.push({
            runs: currentLineRuns,
            width: Units.pt(currentWidth),
            height: Units.pt(maxHeight),
          });
          currentLineRuns = [{ ...run, width: Units.pt(runWidth) }];
          currentWidth = runWidth;
          maxHeight = run.height;
        } else {
          currentLineRuns.push({ ...run, width: Units.pt(runWidth) });
          currentWidth += runWidth;
          maxHeight = Math.max(maxHeight, run.height);
        }
      }
      if (currentLineRuns.length > 0 || lines.length === 0) {
        lines.push({
          runs: currentLineRuns,
          width: Units.pt(currentWidth),
          height: Units.pt(maxHeight || (style.fontSize ? style.fontSize * 1.5 : 18)),
        });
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
        style,
      });
    }
    return frames;
  }

  private paginate(frames: ParagraphFrame[], pageHeight: Points): ParagraphFrame[][] {
    const pages: ParagraphFrame[][] = [];
    let currentPage: ParagraphFrame[] = [];
    let currentY = Units.pt(0);

    // Filter out completely empty frames that don't contribute height or content
    const validFrames = frames.filter(
      (f) => f.lines.length > 0 || f.block.type === 'Image' || (f.style as any)?._isPageBreak,
    );

    for (let i = 0; i < validFrames.length; i++) {
      const frame = validFrames[i];
      if (!frame) continue;

      if ((frame.style as unknown as { _isPageBreak?: boolean })._isPageBreak) {
        if (currentPage.length > 0) {
          pages.push(currentPage);
          currentPage = [];
          currentY = Units.pt(0);
        }
        continue;
      }

      // Check keepWithNext
      let neededHeight = frame.height;
      if (frame.style.keepWithNext && i + 1 < validFrames.length) {
        neededHeight = Units.pt(neededHeight + (validFrames[i + 1]?.height || 0));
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
    return pages.length > 0 ? pages : [[]];
  }

  private finalizePages(pages: ParagraphFrame[][], startingPageNumber: number): PageScene[] {
    const appearance = this.options?.appearance;

    return pages.map((pageFrames, index) => {
      const pageNumber = startingPageNumber + index;
      const side = pageNumber % 2 === 0 ? 'verso' : 'recto'; // RTL: recto is odd

      const marginInner = this.config.marginInner;
      const marginOuter = this.config.marginOuter;
      const marginLeft = side === 'recto' ? marginOuter : marginInner;
      const marginRight = side === 'recto' ? marginInner : marginOuter;

      let topInset = this.config.marginTop;
      let bottomInset = this.config.marginBottom;
      let leftInset = marginLeft;
      let rightInset = marginRight;
      
      if (appearance?.borderStyle && appearance.borderStyle !== 'none') {
        const borderPreset = PAGE_BORDER_PRESETS.find((p) => p.id === appearance.borderStyle);
        const borderMargin = borderPreset?.outerMarginPoints || 20;
        topInset = Math.max(topInset, Units.pt(borderMargin + 18)) as Points;
        bottomInset = Math.max(bottomInset, Units.pt(borderMargin + 18)) as Points;
        leftInset = Math.max(leftInset, Units.pt(borderMargin + 18)) as Points;
        rightInset = Math.max(rightInset, Units.pt(borderMargin + 18)) as Points;
      }

      const contentArea: BoundingBox = {
        x: leftInset,
        y: topInset,
        width: Units.pt(this.config.trimWidth - leftInset - rightInset),
        height: Units.pt(this.config.trimHeight - topInset - bottomInset),
      };

      const elements: PageElement[] = [];
      let currentY = contentArea.y;

      for (const frame of pageFrames) {
        currentY = Units.pt(
          currentY + (frame.style.spaceBefore ? Units.pt(frame.style.spaceBefore) : 0),
        );

        if (frame.block.type === 'Image') {
          elements.push({
            type: 'Image',
            x: contentArea.x,
            y: currentY,
            width: frame.width,
            height: frame.height,
            imageId: frame.block.assetId,
            cropBox: frame.block.cropBox as unknown as import('./page-scene').BoundingBox,
          });
          currentY = Units.pt(currentY + frame.height);
        } else {
          for (const line of frame.lines) {
            const isRtl = frame.style.direction === 'rtl';
            const lineText = line.runs.map((r) => r.text).join('');
            if (lineText.length === 0 && line.height === 0) continue;
            
            const firstRun = line.runs[0];
            const fontFamily =
              firstRun?.fontFamily || frame.style.fontFamily || 'Noto Nastaliq Urdu';
            const fontSize =
              firstRun?.fontSize ||
              (frame.style.fontSize ? Units.pt(frame.style.fontSize) : Units.pt(14));
            const color = firstRun?.color || frame.style.textColor;
            const direction = isRtl ? 'rtl' : 'ltr';
            const alignment = frame.style.alignment || (isRtl ? 'right' : 'left');

            elements.push({
              type: 'TextRun',
              x: contentArea.x,
              y: currentY,
              width: contentArea.width,
              text: lineText,
              fontFamily,
              fontSize,
              color,
              direction,
              alignment,
            });

            currentY = Units.pt(currentY + line.height);
          }
        }

        currentY = Units.pt(
          currentY + (frame.style.spaceAfter ? Units.pt(frame.style.spaceAfter) : 0),
        );
      }

      const pageScene: PageScene = {
        pageNumber,
        logicalPageNumber: pageNumber,
        side,
        trimBox: {
          x: Units.pt(0),
          y: Units.pt(0),
          width: this.config.trimWidth,
          height: this.config.trimHeight,
        },
        bleedBox: {
          x: -this.config.bleed as Points,
          y: -this.config.bleed as Points,
          width: Units.pt(this.config.trimWidth + this.config.bleed * 2),
          height: Units.pt(this.config.trimHeight + this.config.bleed * 2),
        },
        contentArea,
        elements,
        borderStyle: appearance?.borderStyle,
        borderColor: appearance?.borderColor,
        paperTheme: appearance?.paperTheme,
      };

      if (this.furnitureServices?.generateHeaderFooter) {
        const furnitureElements = this.furnitureServices.generateHeaderFooter(pageScene);
        pageScene.elements.push(...furnitureElements);
      } else if (appearance) {
        // Automatically inject Page Number element based on appearance settings
        const showNumber =
          appearance.showPageNumberOnFirstPage || pageNumber > 1 || pages.length === 1;

        if (showNumber) {
          const numStyle = appearance.pageNumberStyle || 'urdu';
          const decoration = appearance.pageNumberDecoration || 'parentheses';
          const pos = appearance.pageNumberPosition || 'bottom-center';

          let numX: Points = Units.pt(0);
          let numY: Points = Units.pt(0);
          const numWidth: Points = Units.pt(80);

          if (pos === 'bottom-center') {
            numX = Units.pt((this.config.trimWidth - numWidth) / 2);
            numY = Units.pt(this.config.trimHeight - this.config.marginBottom * 0.7);
          } else if (pos === 'bottom-outer') {
            numX =
              side === 'recto'
                ? Units.pt(this.config.trimWidth - marginOuter - numWidth)
                : Units.pt(marginOuter);
            numY = Units.pt(this.config.trimHeight - this.config.marginBottom * 0.7);
          } else if (pos === 'bottom-inner') {
            numX =
              side === 'recto'
                ? Units.pt(marginInner)
                : Units.pt(this.config.trimWidth - marginInner - numWidth);
            numY = Units.pt(this.config.trimHeight - this.config.marginBottom * 0.7);
          } else if (pos === 'top-center') {
            numX = Units.pt((this.config.trimWidth - numWidth) / 2);
            numY = Units.pt(Math.max(6, contentArea.y - 18));
          } else if (pos === 'top-outer') {
            numX =
              side === 'recto'
                ? Units.pt(this.config.trimWidth - marginOuter - numWidth)
                : Units.pt(marginOuter);
            numY = Units.pt(Math.max(6, contentArea.y - 18));
          }

          pageScene.elements.push({
            type: 'PageNumber',
            x: numX,
            y: numY,
            width: numWidth,
            number: pageNumber,
            numberStyle: numStyle,
            decoration: decoration,
            fontFamily: appearance.fontFamily || 'Noto Nastaliq Urdu',
            fontSize: Units.pt(11),
            color: appearance.borderColor || '#333333',
          });
        }
      }

      return pageScene;
    });
  }
}

