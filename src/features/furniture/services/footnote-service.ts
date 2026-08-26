import { FootnoteDefinition } from '../../../domain/content';
import { PageScene } from '../../../domain/pagination/page-scene';
import { Points, Units } from '../../../domain/units';
import { PageConfiguration } from '../../../domain/page-config';
import { toEasternArabic } from './number-formatter';
import { TextShaper } from '../../../domain/pagination/layout-pipeline';
import { resolveParagraphStyle } from '../../../domain/styles/cascade';
import { StyleSheet } from '../../../domain/styles';

export interface FootnoteAllocation {
  id: string;
  marker: string;
  height: Points;
}

export class FootnoteService {
  constructor(
    private shaper: TextShaper,
    private config: PageConfiguration,
    private styleSheet: StyleSheet,
  ) {}

  public getFootnoteMarker(index: number, style: 'arabic' | 'eastern-arabic' | 'symbol'): string {
    if (style === 'eastern-arabic') return toEasternArabic(index);
    if (style === 'symbol') {
      const symbols = ['*', '†', '‡', '§', '‖', '¶'];
      return symbols[(index - 1) % symbols.length] ?? '*';
    }
    return index.toString();
  }

  public calculateFootnotesHeight(footnotes: FootnoteDefinition[], availableWidth: Points): Points {
    let totalHeight = Units.pt(0);
    if (footnotes.length === 0) return totalHeight;

    // Add separator line height and spacing
    totalHeight = Units.pt(totalHeight + 15);

    for (const fn of footnotes) {
      const style = resolveParagraphStyle(
        fn.paragraphStyleId,
        this.styleSheet,
        fn.localParagraphOverrides,
      );
      const runs = this.shaper.shapeText(fn.textRun, style);
      // Rough height calculation for mock
      let fnHeight = Units.pt(0);
      for (const run of runs) {
        fnHeight = Units.pt(Math.max(fnHeight, run.height));
      }
      totalHeight = Units.pt(totalHeight + fnHeight + 5); // 5pt spacing
    }

    return totalHeight;
  }

  public placeFootnotes(
    page: PageScene,
    footnotes: FootnoteDefinition[],
    bottomY: Points,
    width: Points,
    isRtl: boolean,
  ): void {
    if (footnotes.length === 0) return;

    // Place separator line
    const startY = Units.pt(bottomY - this.calculateFootnotesHeight(footnotes, width) + 10);

    page.elements.push({
      type: 'Line',
      x1: isRtl
        ? Units.pt(page.contentArea.x + page.contentArea.width - width * 0.3)
        : page.contentArea.x,
      y1: startY,
      x2: isRtl
        ? Units.pt(page.contentArea.x + page.contentArea.width)
        : Units.pt(page.contentArea.x + width * 0.3),
      y2: startY,
      thickness: Units.pt(0.5),
      color: '#000000',
    });

    let currentY = Units.pt(startY + 5);

    for (const fn of footnotes) {
      const style = resolveParagraphStyle(
        fn.paragraphStyleId,
        this.styleSheet,
        fn.localParagraphOverrides,
      );
      const runs = this.shaper.shapeText(fn.textRun, style);

      const fnNumStr = fn.marker; // usually provided in footnote definition
      const fullText = `${fnNumStr} ${runs.map((r) => r.text).join('')}`;

      page.elements.push({
        type: 'TextRun',
        x: isRtl ? Units.pt(page.contentArea.x + page.contentArea.width - 20) : page.contentArea.x, // Simplified placement
        y: currentY,
        text: fullText,
        fontFamily: style.fontFamily || 'Nastaliq',
        fontSize: Units.pt(style.fontSize ? style.fontSize - 2 : 10),
        direction: style.direction || 'rtl',
      });

      currentY = Units.pt(currentY + 15); // mock line height
    }
  }
}
