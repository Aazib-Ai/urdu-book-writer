import {
  normalizeSearchText,
  matchesSearchQuery,
  segmentWords,
  segmentGraphemes,
} from '../text-search';

describe('text-search domain utility', () => {
  describe('normalizeSearchText', () => {
    it('returns empty string for empty input', () => {
      expect(normalizeSearchText('')).toBe('');
    });

    it('lowercases english characters', () => {
      expect(normalizeSearchText('Urdu Book Writer')).toBe('urdu book writer');
    });

    it('normalizes Eastern Arabic-Indic digits to ASCII standard digits', () => {
      expect(normalizeSearchText('جلد ۱ صفحہ ۲۵')).toBe('جلد 1 صفحہ 25');
      expect(normalizeSearchText('باب ۰۱۲۳۴۵۶۷۸۹')).toBe('باب 0123456789');
      expect(normalizeSearchText('باب ٠١٢٣٤٥٦٧٨٩')).toBe('باب 0123456789');
    });

    it('strips Arabic and Urdu diacritics / Harkat (Fatha, Kasra, Damma, Shadda, etc.)', () => {
      // "کِتَابُ الصَّلَاةِ" -> "کتاب الصلاۃ" / "کتاب الصلاہ"
      const withDiacritics = 'کِتَابُ الصَّلَاةِ';
      const normalized = normalizeSearchText(withDiacritics);
      expect(normalized).toBe('کتاب الصلاہ');
    });

    it('normalizes Alef variants (آ, أ, إ, ٱ -> ا)', () => {
      expect(normalizeSearchText('قرآن')).toBe('قران');
      expect(normalizeSearchText('إسلام')).toBe('اسلام');
      expect(normalizeSearchText('أصول')).toBe('اصول');
    });

    it('normalizes Yeh variants (ي, ى, ے -> ی)', () => {
      expect(normalizeSearchText('علی')).toBe('علی');
      expect(normalizeSearchText('علي')).toBe('علی');
      expect(normalizeSearchText('کتابے')).toBe('کتابی');
    });

    it('normalizes Kaf and Heh variants', () => {
      expect(normalizeSearchText('كتاب')).toBe('کتاب');
      expect(normalizeSearchText('مکتبة')).toBe('مکتبہ');
    });
  });

  describe('matchesSearchQuery', () => {
    it('matches exact text', () => {
      expect(matchesSearchQuery('اصول الفقه', 'اصول الفقه')).toBe(true);
    });

    it('matches text with diacritics when search query has no diacritics', () => {
      expect(matchesSearchQuery('دَرْسِ نِظَامِی', 'درس نظامی')).toBe(true);
    });

    it('matches text when search query has mixed numerals (Eastern vs ASCII)', () => {
      expect(matchesSearchQuery('جلد 1', 'جلد ۱')).toBe(true);
      expect(matchesSearchQuery('جلد ۱', 'جلد 1')).toBe(true);
      expect(matchesSearchQuery('باب 4', 'باب ۴')).toBe(true);
    });

    it('matches partial substring query', () => {
      expect(matchesSearchQuery('تاریخ اسلام حصہ اول', 'اسلام')).toBe(true);
    });

    it('returns true for empty query', () => {
      expect(matchesSearchQuery('کتاب کا نام', '')).toBe(true);
      expect(matchesSearchQuery('کتاب کا نام', '   ')).toBe(true);
    });

    it('returns false when no match exists', () => {
      expect(matchesSearchQuery('فقہ حنفی', 'حدیث')).toBe(false);
    });
  });

  describe('segmentWords', () => {
    it('splits Urdu text into words on whitespace and ZWNJ', () => {
      expect(segmentWords('ایک دو تین')).toEqual(['ایک', 'دو', 'تین']);
      expect(segmentWords('بے\u200Cوقوف آدمی')).toEqual(['بے', 'وقوف', 'آدمی']);
    });

    it('filters out punctuation marks and non-word characters', () => {
      expect(segmentWords('«حدیث شریف»، صفحہ ۲۵۔')).toEqual(['حدیث', 'شریف', 'صفحہ', '۲۵']);
      expect(segmentWords('--- ... ،،، ؟؟؟')).toEqual([]);
    });
  });

  describe('segmentGraphemes', () => {
    it('segments characters preserving combining marks attached to base letter', () => {
      // "کِ" is 1 grapheme
      expect(segmentGraphemes('کِ')).toEqual(['کِ']);
      // "مُحَمَّد" is 4 graphemes
      expect(segmentGraphemes('مُحَمَّد')).toEqual(['مُ', 'حَ', 'مَّ', 'د']);
    });
  });
});

