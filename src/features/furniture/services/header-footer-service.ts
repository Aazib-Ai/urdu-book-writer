import { HeaderFooterTemplate } from '../../../domain/page-furniture';
import { PageScene, HeaderFooterElement } from '../../../domain/pagination/page-scene';
import { PageConfiguration } from '../../../domain/page-config';
import { Units } from '../../../domain/units';
import { toEasternArabic } from './number-formatter';

export class HeaderFooterService {
  constructor(private config: PageConfiguration) {}

  public generateElements(
    page: PageScene,
    template: HeaderFooterTemplate,
    chapterTitle: string,
    sectionTitle: string,
    isFirstPageOfChapter: boolean,
    isBlankPage: boolean,
    useEasternArabic: boolean = false,
  ): HeaderFooterElement[] {
    if (isBlankPage) {
      return [];
    }

    const elements: HeaderFooterElement[] = [];
    const width = Units.pt(
      this.config.trimWidth - this.config.marginInner - this.config.marginOuter,
    );

    // Page Number
    const pageNumStr = useEasternArabic
      ? toEasternArabic(page.logicalPageNumber)
      : page.logicalPageNumber.toString();

    const isRecto = page.side === 'recto';

    // First page of chapter: suppress header, show footer
    if (!isFirstPageOfChapter) {
      // Header
      const headerContent = this.resolveTemplate(
        isRecto ? template.fields.bookTitle : template.fields.chapterTitle || chapterTitle,
        pageNumStr,
      );

      if (headerContent) {
        elements.push({
          type: 'HeaderFooter',
          x: isRecto ? this.config.marginOuter : this.config.marginInner,
          y: Units.pt(this.config.marginTop / 2),
          width,
          height: Units.pt(this.config.headerHeight),
          content: headerContent,
          isHeader: true,
        });
      }
    }

    // Footer
    const footerContent = this.resolveTemplate(template.fields.pageNumber, pageNumStr); // simple example
    if (footerContent) {
      elements.push({
        type: 'HeaderFooter',
        x: isRecto ? this.config.marginOuter : this.config.marginInner,
        y: Units.pt(this.config.trimHeight - this.config.marginBottom / 2),
        width,
        height: Units.pt(this.config.footerHeight),
        content: footerContent,
        isHeader: false,
      });
    }

    return elements;
  }

  private resolveTemplate(fieldContent: string | undefined, pageNum: string): string {
    if (!fieldContent) return '';
    return fieldContent.replace('{pageNumber}', pageNum);
  }
}
