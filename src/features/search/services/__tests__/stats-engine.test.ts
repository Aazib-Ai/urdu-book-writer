import { StatsEngine } from '../stats-engine';
import { ContentDocument } from '../../../../domain/content';
import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';

describe('StatsEngine', () => {
  describe('countWords', () => {
    it('returns 0 for empty or whitespace-only text', () => {
      expect(StatsEngine.countWords('')).toBe(0);
      expect(StatsEngine.countWords('    \n\t  ')).toBe(0);
      expect(StatsEngine.countWords('۔ ، ؛ ؟ !')).toBe(0);
    });

    it('counts words separated by standard whitespace', () => {
      const text = 'یہ ایک معلوماتی کتاب ہے';
      expect(StatsEngine.countWords(text)).toBe(5);
    });

    it('treats Zero-Width Non-Joiner (ZWNJ: \\u200C) as word boundary', () => {
      // "دیکھ‌رہا" has ZWNJ between دیکھ and رہا
      const textWithZwnj = 'وہ کام دیکھ\u200Cرہا تھا اور بے\u200Cوقوف بن گیا۔';
      // Words: وہ (1), کام (2), دیکھ (3), رہا (4), تھا (5), اور (6), بے (7), وقوف (8), بن (9), گیا (10)
      expect(StatsEngine.countWords(textWithZwnj)).toBe(10);
    });

    it('strips Urdu punctuation without counting punctuation tokens as words', () => {
      const text = '«قرآن مجید» اللہ کی آخری کتاب ہے، جس کی حفاظت کا ذمہ اللہ نے لیا ہے۔';
      expect(StatsEngine.countWords(text)).toBe(16);
    });

    it('counts words containing mixed numerals', () => {
      const text = 'جلد 1 صفحہ 150 پر لکھا ہے کہ باب ۳ اہم ہے۔';
      expect(StatsEngine.countWords(text)).toBe(12);
    });
  });

  describe('countCharacters', () => {
    it('counts visual grapheme clusters rather than raw code points for diacritics', () => {
      // "کِ" is 2 code points (ک + kasra), but 1 grapheme cluster
      const charWithDiacritic = 'کِ';
      const stats = StatsEngine.countCharacters(charWithDiacritic);
      expect(stats.graphemes).toBe(1);
      expect(stats.codePoints).toBe(2);
      expect(stats.graphemesWithoutSpaces).toBe(1);
    });

    it('accurately counts multi-tashkeel Arabic/Urdu words', () => {
      // "مُحَمَّد" -> 8 code points, 4 grapheme clusters
      const word = 'مُحَمَّد';
      const stats = StatsEngine.countCharacters(word);
      expect(stats.graphemes).toBe(4);
      expect(stats.codePoints).toBe(8);
      expect(stats.graphemesWithoutSpaces).toBe(4);
    });

    it('distinguishes total graphemes and graphemes without spaces', () => {
      const text = 'الف ب ج'; // 'الف' (3) + ' ' (1) + 'ب' (1) + ' ' (1) + 'ج' (1) = 7 graphemes, 5 without spaces
      const stats = StatsEngine.countCharacters(text);
      expect(stats.graphemes).toBe(7);
      expect(stats.graphemesWithoutSpaces).toBe(5);
    });
  });

  describe('calculateChapterStats', () => {
    const doc: ContentDocument = {
      id: 'doc-1',
      nodeId: 'node-1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Heading',
          id: 'b-1' as BlockId,
          level: 1,
          textRun: { text: 'باب اول', spans: [] },
        },
        {
          type: 'Paragraph',
          id: 'b-2' as BlockId,
          textRun: { text: 'یہ پہلا پیراگراف ہے۔', spans: [] },
        },
        {
          type: 'Paragraph',
          id: 'b-3' as BlockId,
          textRun: { text: 'یہ دوسرا پیراگراف ہے۔', spans: [] },
        },
      ],
    };

    it('computes chapter statistics correctly', () => {
      const chStats = StatsEngine.calculateChapterStats(doc, 'پہلا باب');
      expect(chStats.nodeId).toBe('node-1');
      expect(chStats.title).toBe('پہلا باب');
      expect(chStats.paragraphCount).toBe(3);
      expect(chStats.wordCount).toBe(10);
      expect(chStats.readingTimeMinutes).toBe(1);
    });
  });

  describe('calculateBookStats', () => {
    const doc1: ContentDocument = {
      id: 'doc-1',
      nodeId: 'ch-1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b-1' as BlockId,
          textRun: { text: 'کتاب کا تعارف اور اہمیت۔', spans: [] },
        },
      ],
    };
    const doc2: ContentDocument = {
      id: 'doc-2',
      nodeId: 'ch-2' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b-2' as BlockId,
          textRun: { text: 'تفصیلی مباحث اور نتائج۔', spans: [] },
        },
      ],
    };

    it('aggregates book statistics with reading time, page estimate, and chapter breakdown', () => {
      const bookStats = StatsEngine.calculateBookStats([doc1, doc2], 180, 250);
      expect(bookStats.totalChapters).toBe(2);
      expect(bookStats.totalParagraphs).toBe(2);
      expect(bookStats.totalWords).toBe(9);
      expect(bookStats.chapterBreakdown).toHaveLength(2);
    });
  });

  describe('calculateRangeStats', () => {
    it('calculates statistics for selected text range', () => {
      const rangeText = 'علم ایک عظیم نور ہے۔\nجہالت تاریکی ہے۔';
      const rangeStats = StatsEngine.calculateRangeStats(rangeText);
      expect(rangeStats.wordCount).toBe(8);
      expect(rangeStats.paragraphCount).toBe(2);
      expect(rangeStats.readingTimeMinutes).toBe(1);
    });
  });
});
