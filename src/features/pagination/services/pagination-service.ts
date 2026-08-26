import { ContentDocument } from '../../../domain/content';
import { StyleSheet } from '../../../domain/styles';
import { PageConfiguration } from '../../../domain/page-config';
import { PageScene } from '../../../domain/pagination/page-scene';
import { LayoutPipeline, MockTextShaper } from '../../../domain/pagination/layout-pipeline';

export interface PaginationResult {
  pages: PageScene[];
  farmaWarnings: string[];
}

export class PaginationService {
  /**
   * Paginates a document into a series of immutable PageScenes.
   */
  public paginate(
    document: ContentDocument,
    styleSheet: StyleSheet,
    config: PageConfiguration,
  ): PaginationResult {
    const shaper = new MockTextShaper();
    const pipeline = new LayoutPipeline(shaper, config, styleSheet);

    const pages = pipeline.layoutDocument(document);

    // Farma Alignment Helper (Check multiples of 16)
    const farmaWarnings: string[] = [];
    const remainder = pages.length % 16;
    if (remainder !== 0) {
      const needed = 16 - remainder;
      farmaWarnings.push(
        `Total page count (${pages.length}) is not a multiple of 16. Consider adding ${needed} blank pages to reach farma alignment.`,
      );
    }

    return {
      pages,
      farmaWarnings,
    };
  }

  /**
   * Example stub for incremental re-pagination
   * In a full implementation, this would start pagination from the changed block,
   * reusing previously calculated PageScenes before the change point.
   */
  public paginateIncremental(
    document: ContentDocument,
    styleSheet: StyleSheet,
    config: PageConfiguration,
    previousPages: PageScene[],
    changedBlockId: string,
  ): PaginationResult {
    // For now, fallback to full pagination.
    return this.paginate(document, styleSheet, config);
  }
}
