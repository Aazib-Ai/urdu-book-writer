import { PageScene, PageElement } from '../../../domain/pagination/page-scene';
import { Units, Points } from '../../../domain/units';
import { PageConfiguration } from '../../../domain/page-config';

export type SpecialPageType = 'title' | 'half-title' | 'dedication' | 'blank' | 'colophon';

export class SpecialPageService {
  /**
   * Generates a template PageScene for a specific special page type.
   */
  public generateSpecialPage(
    type: SpecialPageType,
    pageNumber: number,
    config: PageConfiguration,
    metadata: { title?: string; author?: string; publisher?: string; text?: string },
  ): PageScene {
    const side = pageNumber % 2 === 0 ? 'verso' : 'recto';
    const trimBox = {
      x: Units.pt(0),
      y: Units.pt(0),
      width: config.trimWidth,
      height: config.trimHeight,
    };
    const bleedBox = {
      x: -config.bleed as Points,
      y: -config.bleed as Points,
      width: Units.pt(config.trimWidth + config.bleed * 2),
      height: Units.pt(config.trimHeight + config.bleed * 2),
    };

    const marginInner = config.marginInner;
    const marginOuter = config.marginOuter;
    const marginLeft = side === 'recto' ? marginOuter : marginInner;
    const marginRight = side === 'recto' ? marginInner : marginOuter;

    const contentArea = {
      x: marginLeft,
      y: config.marginTop,
      width: Units.pt(config.trimWidth - marginLeft - marginRight),
      height: Units.pt(config.trimHeight - config.marginTop - config.marginBottom),
    };

    const elements: PageElement[] = [];
    const centerX = Units.pt(contentArea.x + contentArea.width / 2);

    switch (type) {
      case 'title':
        if (metadata.title) {
          elements.push({
            type: 'TextRun',
            x: Units.pt(centerX - 100), // mock centering
            y: Units.pt(contentArea.y + 150),
            text: metadata.title,
            fontFamily: 'Nastaliq',
            fontSize: Units.pt(36),
            direction: 'rtl',
          });
        }
        if (metadata.author) {
          elements.push({
            type: 'TextRun',
            x: Units.pt(centerX - 50),
            y: Units.pt(contentArea.y + 200),
            text: metadata.author,
            fontFamily: 'Nastaliq',
            fontSize: Units.pt(18),
            direction: 'rtl',
          });
        }
        if (metadata.publisher) {
          elements.push({
            type: 'TextRun',
            x: Units.pt(centerX - 40),
            y: Units.pt(contentArea.y + contentArea.height - 50),
            text: metadata.publisher,
            fontFamily: 'Nastaliq',
            fontSize: Units.pt(14),
            direction: 'rtl',
          });
        }
        break;
      case 'half-title':
        if (metadata.title) {
          elements.push({
            type: 'TextRun',
            x: Units.pt(centerX - 100),
            y: Units.pt(contentArea.y + contentArea.height / 3),
            text: metadata.title,
            fontFamily: 'Nastaliq',
            fontSize: Units.pt(36),
            direction: 'rtl',
          });
        }
        break;
      case 'dedication':
        if (metadata.text) {
          elements.push({
            type: 'TextRun',
            x: Units.pt(centerX - 100),
            y: Units.pt(contentArea.y + contentArea.height / 2),
            text: metadata.text,
            fontFamily: 'Nastaliq',
            fontSize: Units.pt(16),
            direction: 'rtl', // Often italicized, but Nastaliq lacks true italics, so we rely on placement
          });
        }
        break;
      case 'blank':
        // Intentionally blank
        break;
      case 'colophon':
        elements.push({
          type: 'TextRun',
          x: contentArea.x,
          y: Units.pt(contentArea.y + contentArea.height - 150),
          text: metadata.text || 'Copyright Page / Colophon Information',
          fontFamily: 'Nastaliq',
          fontSize: Units.pt(12),
          direction: 'rtl',
        });
        break;
    }

    return {
      pageNumber,
      logicalPageNumber: pageNumber, // This might be unnumbered logically
      side,
      trimBox,
      bleedBox,
      contentArea,
      elements,
    };
  }
}
