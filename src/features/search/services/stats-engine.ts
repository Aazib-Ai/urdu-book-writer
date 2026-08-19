import { ContentDocument } from '../../../domain/content';
import { OutlineTree, flattenTree } from '../../../domain/outline';
import { NodeId } from '../../../domain/ids';
import {
  segmentWords,
  segmentGraphemes,
} from '../../../domain/search/text-search';
import {
  ChapterStats,
  BookStats,
  RangeStats,
} from '../models/search-models';

const DEFAULT_READING_SPEED_WPM = 180;
const DEFAULT_WORDS_PER_PAGE = 250;

/**
 * High-precision document statistics engine adhering to Urdu and Arabic typography rules.
 */
export class StatsEngine {
  /**
   * Counts words in text using Urdu segmentation rules (whitespace and ZWNJ).
   */
  public static countWords(text: string): number {
    return segmentWords(text).length;
  }

  /**
   * Counts grapheme clusters (visual characters), graphemes without whitespace, and code points.
   */
  public static countCharacters(text: string): {
    graphemes: number;
    graphemesWithoutSpaces: number;
    codePoints: number;
  } {
    if (!text) {
      return { graphemes: 0, graphemesWithoutSpaces: 0, codePoints: 0 };
    }

    const graphemeList = segmentGraphemes(text);
    const graphemes = graphemeList.length;
    const graphemesWithoutSpaces = graphemeList.filter(
      (g) => !/^\s+$/.test(g)
    ).length;
    const codePoints = Array.from(text).length;

    return {
      graphemes,
      graphemesWithoutSpaces,
      codePoints,
    };
  }

  /**
   * Calculates statistics for a single ContentDocument.
   */
  public static calculateChapterStats(
    doc: ContentDocument,
    title: string = 'Untitled Chapter',
    readingSpeedWpm: number = DEFAULT_READING_SPEED_WPM
  ): ChapterStats {
    if (!doc || !doc.blocks) {
      return {
        nodeId: doc ? doc.nodeId : ('' as NodeId),
        title,
        wordCount: 0,
        characterCount: 0,
        characterCountWithoutSpaces: 0,
        codePointCount: 0,
        paragraphCount: 0,
        readingTimeMinutes: 0,
      };
    }

    let totalWords = 0;
    let totalGraphemes = 0;
    let totalGraphemesNoSpaces = 0;
    let totalCodePoints = 0;
    let paragraphCount = 0;

    for (const block of doc.blocks) {
      if (block.type === 'PageBreak' || !('textRun' in block)) {
        continue;
      }

      const text = block.textRun.text;
      if (!text || text.trim() === '') {
        continue;
      }

      paragraphCount++;
      totalWords += StatsEngine.countWords(text);

      const charStats = StatsEngine.countCharacters(text);
      totalGraphemes += charStats.graphemes;
      totalGraphemesNoSpaces += charStats.graphemesWithoutSpaces;
      totalCodePoints += charStats.codePoints;
    }

    const readingTimeMinutes =
      totalWords > 0 ? Math.max(1, Math.ceil(totalWords / readingSpeedWpm)) : 0;

    return {
      nodeId: doc.nodeId,
      title,
      wordCount: totalWords,
      characterCount: totalGraphemes,
      characterCountWithoutSpaces: totalGraphemesNoSpaces,
      codePointCount: totalCodePoints,
      paragraphCount,
      readingTimeMinutes,
    };
  }

  /**
   * Calculates statistics across an entire book.
   */
  public static async calculateBookStats(
    tree: OutlineTree,
    loadDocument: (nodeId: NodeId) => Promise<ContentDocument | null>,
    readingSpeedWpm: number = DEFAULT_READING_SPEED_WPM,
    wordsPerPage: number = DEFAULT_WORDS_PER_PAGE
  ): Promise<BookStats> {
    if (!tree) {
      return {
        totalWords: 0,
        totalCharacters: 0,
        totalCharactersWithoutSpaces: 0,
        totalCodePoints: 0,
        totalParagraphs: 0,
        totalChapters: 0,
        estimatedPages: 0,
        averageWordsPerPage: 0,
        estimatedReadingTimeMinutes: 0,
        readingSpeedWpm,
        chapterBreakdown: [],
      };
    }

    const nodes = flattenTree(tree);
    const chapterBreakdown: ChapterStats[] = [];

    let totalWords = 0;
    let totalCharacters = 0;
    let totalCharactersWithoutSpaces = 0;
    let totalCodePoints = 0;
    let totalParagraphs = 0;

    for (const node of nodes) {
      const doc = await loadDocument(node.id);
      if (!doc) continue;

      const chStats = StatsEngine.calculateChapterStats(
        doc,
        node.title,
        readingSpeedWpm
      );

      chapterBreakdown.push(chStats);
      totalWords += chStats.wordCount;
      totalCharacters += chStats.characterCount;
      totalCharactersWithoutSpaces += chStats.characterCountWithoutSpaces;
      totalCodePoints += chStats.codePointCount;
      totalParagraphs += chStats.paragraphCount;
    }

    const totalChapters = chapterBreakdown.length;
    const estimatedPages =
      totalWords > 0
        ? Math.max(totalChapters, Math.ceil(totalWords / wordsPerPage))
        : 0;

    const averageWordsPerPage =
      estimatedPages > 0 ? Math.round(totalWords / estimatedPages) : 0;

    const estimatedReadingTimeMinutes =
      totalWords > 0 ? Math.max(1, Math.ceil(totalWords / readingSpeedWpm)) : 0;

    return {
      totalWords,
      totalCharacters,
      totalCharactersWithoutSpaces,
      totalCodePoints,
      totalParagraphs,
      totalChapters,
      estimatedPages,
      averageWordsPerPage,
      estimatedReadingTimeMinutes,
      readingSpeedWpm,
      chapterBreakdown,
    };
  }

  /**
   * Calculates statistics for a selected range of text.
   */
  public static calculateRangeStats(
    text: string,
    readingSpeedWpm: number = DEFAULT_READING_SPEED_WPM
  ): RangeStats {
    if (!text || text.trim() === '') {
      return {
        wordCount: 0,
        characterCount: 0,
        characterCountWithoutSpaces: 0,
        codePointCount: 0,
        paragraphCount: 0,
        readingTimeMinutes: 0,
      };
    }

    const wordCount = StatsEngine.countWords(text);
    const charStats = StatsEngine.countCharacters(text);
    const paragraphs = text
      .split(/\r?\n+/)
      .filter((p) => p.trim().length > 0).length;

    const readingTimeMinutes =
      wordCount > 0 ? Math.max(1, Math.ceil(wordCount / readingSpeedWpm)) : 0;

    return {
      wordCount,
      characterCount: charStats.graphemes,
      characterCountWithoutSpaces: charStats.graphemesWithoutSpaces,
      codePointCount: charStats.codePoints,
      paragraphCount: Math.max(1, paragraphs),
      readingTimeMinutes,
    };
  }
}
