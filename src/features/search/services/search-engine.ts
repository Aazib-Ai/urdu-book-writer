import { ContentDocument, ContentBlock } from '../../../domain/content';
import { OutlineTree, flattenTree } from '../../../domain/outline';
import { NodeId } from '../../../domain/ids';
import {
  buildNormalizedCharMap,
  isArabicDiacritic,
  TextNormalizationOptions,
} from '../../../domain/search/text-search';
import {
  SearchResult,
  SearchOptions,
  PreviewContext,
} from '../models/search-models';

const CONTEXT_RADIUS = 35;

/**
 * Unicode-safe search engine for Urdu and Arabic manuscripts.
 * Supports document-level and whole-book search with granular normalization options.
 */
export class SearchEngine {
  /**
   * Finds occurrences of query inside a raw text string according to search options.
   * Returns code-point offsets and lengths relative to the original un-normalized text.
   */
  public static findInText(
    text: string,
    query: string,
    options: SearchOptions = {}
  ): { offset: number; matchLength: number; matchedText: string }[] {
    if (!text || !query || query.trim() === '') {
      return [];
    }

    const {
      caseSensitive = false,
      normalizeDiacritics = true,
      normalizeVariants = true,
      normalizeDigits = true,
      wholeWord = false,
    } = options;

    const normOpts: TextNormalizationOptions = {
      caseSensitive,
      normalizeDiacritics,
      normalizeVariants,
      normalizeDigits,
      collapseWhitespace: false,
    };

    const targetMap = buildNormalizedCharMap(text, normOpts);
    const queryMap = buildNormalizedCharMap(query, normOpts);

    const normTarget = targetMap.normalized;
    const normQuery = queryMap.normalized;

    if (!normQuery || normQuery.length === 0 || !normTarget || normTarget.length === 0) {
      return [];
    }

    const originalCodePoints = Array.from(text);
    const results: { offset: number; matchLength: number; matchedText: string }[] = [];

    let searchStart = 0;

    while (searchStart <= normTarget.length - normQuery.length) {
      const matchNormIndex = normTarget.indexOf(normQuery, searchStart);
      if (matchNormIndex === -1) {
        break;
      }

      // Check whole-word boundary if requested
      if (wholeWord) {
        const charBefore = matchNormIndex > 0 ? normTarget[matchNormIndex - 1] ?? ' ' : ' ';
        const charAfter =
          matchNormIndex + normQuery.length < normTarget.length
            ? normTarget[matchNormIndex + normQuery.length] ?? ' '
            : ' ';

        const isWordChar = (ch: string) =>
          /[\p{L}\p{N}\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/u.test(
            ch
          );

        if (isWordChar(charBefore) || isWordChar(charAfter)) {
          searchStart = matchNormIndex + 1;
          continue;
        }
      }

      // Map normalized range back to original code-point offsets
      const origStart = targetMap.normToOrigIndex[matchNormIndex]!;
      const lastNormIndex = matchNormIndex + normQuery.length - 1;
      const origEndBase = targetMap.normToOrigIndex[lastNormIndex]!;

      // Include any trailing combining marks/diacritics attached to the last base letter
      let origEnd = origEndBase + 1;
      if (normalizeDiacritics) {
        while (
          origEnd < originalCodePoints.length &&
          isArabicDiacritic(originalCodePoints[origEnd]!)
        ) {
          origEnd++;
        }
      }

      const matchLength = origEnd - origStart;
      const matchedText = originalCodePoints.slice(origStart, origEnd).join('');

      results.push({
        offset: origStart,
        matchLength,
        matchedText,
      });

      searchStart = matchNormIndex + Math.max(1, normQuery.length);
    }

    return results;
  }

  /**
   * Generates a safe preview context window around a matched substring.
   */
  public static createPreviewContext(
    text: string,
    offset: number,
    matchLength: number,
    radius: number = CONTEXT_RADIUS
  ): PreviewContext {
    const codePoints = Array.from(text);
    const startContext = Math.max(0, offset - radius);
    const endContext = Math.min(codePoints.length, offset + matchLength + radius);

    let before = codePoints.slice(startContext, offset).join('');
    if (startContext > 0) {
      before = '...' + before;
    }

    const match = codePoints.slice(offset, offset + matchLength).join('');

    let after = codePoints.slice(offset + matchLength, endContext).join('');
    if (endContext < codePoints.length) {
      after = after + '...';
    }

    return { before, match, after };
  }

  /**
   * Searches a single ContentDocument for occurrences of query.
   */
  public static searchDocument(
    doc: ContentDocument,
    query: string,
    options: SearchOptions = {},
    chapterTitle?: string
  ): SearchResult[] {
    if (!doc || !doc.blocks || !query || query.trim() === '') {
      return [];
    }

    const results: SearchResult[] = [];

    doc.blocks.forEach((block: ContentBlock, blockIndex: number) => {
      if (block.type === 'PageBreak' || !('textRun' in block)) {
        return;
      }

      const text = block.textRun?.text || "";
      if (!text) return;

      const matches = SearchEngine.findInText(text, query, options);

      for (const m of matches) {
        const previewContext = SearchEngine.createPreviewContext(
          text,
          m.offset,
          m.matchLength
        );

        results.push({
          id: `${doc.nodeId}-${block.id}-${m.offset}`,
          chapterNodeId: doc.nodeId,
          chapterTitle,
          blockId: block.id,
          blockIndex,
          offset: m.offset,
          matchLength: m.matchLength,
          matchedText: m.matchedText,
          previewContext,
        });
      }
    });

    return results;
  }

  /**
   * Searches across all chapters/content units in an outline tree without mounting them into React state.
   */
  public static async searchBook(
    tree: OutlineTree,
    loadDocument: (nodeId: NodeId) => Promise<ContentDocument | null>,
    query: string,
    options: SearchOptions = {}
  ): Promise<SearchResult[]> {
    if (!tree || !query || query.trim() === '') {
      return [];
    }

    const nodes = flattenTree(tree);
    const allResults: SearchResult[] = [];

    for (const node of nodes) {
      // Exclude root and non-content structural nodes without documents if desired
      const doc = await loadDocument(node.id);
      if (!doc) continue;

      const chapterResults = SearchEngine.searchDocument(
        doc,
        query,
        options,
        node.title
      );
      allResults.push(...chapterResults);
    }

    return allResults;
  }
}
