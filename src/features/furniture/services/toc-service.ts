import { DocumentHeading } from '../../../domain/content';
import { PageScene } from '../../../domain/pagination/page-scene';

export interface TocEntry {
  title: string;
  pageNumber: number;
  level: number;
}

export class TocService {
  public generateTocEntries(
    headings: DocumentHeading[],
    pageScenes: PageScene[],
    headingToPageNumber?: Map<string, number>,
    maxLevel: number = 3,
  ): TocEntry[] {
    const entries: TocEntry[] = [];

    for (const h of headings) {
      if (h.level > maxLevel) continue;

      const pageNum = headingToPageNumber
        ? (headingToPageNumber.get(h.id) ?? headingToPageNumber.get(h.blockId) ?? 1)
        : 1;

      entries.push({
        title: h.text,
        pageNumber: pageNum,
        level: h.level,
      });
    }

    return entries;
  }
}
