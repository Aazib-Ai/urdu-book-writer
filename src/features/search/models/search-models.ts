import { NodeId, BlockId } from '../../../domain/ids';

export type SearchScope = 'currentChapter' | 'wholeBook';

export interface SearchOptions {
  caseSensitive?: boolean;
  normalizeDiacritics?: boolean;
  normalizeVariants?: boolean;
  normalizeDigits?: boolean;
  wholeWord?: boolean;
}

export interface PreviewContext {
  before: string;
  match: string;
  after: string;
}

export interface SearchResult {
  id: string;
  chapterNodeId: NodeId;
  chapterTitle?: string;
  blockId: BlockId;
  blockIndex: number;
  offset: number; // code-point offset in block
  matchLength: number; // code-point length of matched text in original block
  matchedText: string; // original text slice from block
  previewContext: PreviewContext;
}

export interface ChapterStats {
  nodeId: NodeId;
  title: string;
  wordCount: number;
  characterCount: number; // Grapheme clusters
  characterCountWithoutSpaces: number;
  codePointCount: number;
  paragraphCount: number;
  readingTimeMinutes: number;
}

export interface BookStats {
  totalWords: number;
  totalCharacters: number; // Grapheme clusters
  totalCharactersWithoutSpaces: number;
  totalCodePoints: number;
  totalParagraphs: number;
  totalChapters: number;
  estimatedPages: number;
  averageWordsPerPage: number;
  estimatedReadingTimeMinutes: number;
  readingSpeedWpm: number;
  chapterBreakdown: ChapterStats[];
}

export interface RangeStats {
  wordCount: number;
  characterCount: number;
  characterCountWithoutSpaces: number;
  codePointCount: number;
  paragraphCount: number;
  readingTimeMinutes: number;
}
