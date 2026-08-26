import {
  toUrduDigits,
  toArabicDigits,
  toWesternDigits,
  toUrduBracketNumber,
  toUrduFootnoteNumber,
  formatUrduNumber,
  toUrduOrdinalWords,
  toAbjadNumeral,
  formatPageNumber,
  HARAKAT_NUMERALS,
  URDU_DIGITS,
  ARABIC_DIGITS,
} from '../numerals';


describe('Urdu and Arabic Numerals Utility Module', () => {
  describe('URDU_DIGITS and ARABIC_DIGITS constants', () => {
    it('contains all 10 Urdu digits matching U+06F0 through U+06F9', () => {
      expect(URDU_DIGITS).toHaveLength(10);
      expect(URDU_DIGITS).toEqual(['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']);
      for (let i = 0; i < 10; i++) {
        expect(URDU_DIGITS[i]?.charCodeAt(0)).toBe(0x06f0 + i);
      }
    });

    it('contains all 10 Arabic digits matching U+0660 through U+0669', () => {
      expect(ARABIC_DIGITS).toHaveLength(10);
      expect(ARABIC_DIGITS).toEqual(['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']);
      for (let i = 0; i < 10; i++) {
        expect(ARABIC_DIGITS[i]?.charCodeAt(0)).toBe(0x0660 + i);
      }
    });
  });

  describe('HARAKAT_NUMERALS constant', () => {
    it('exports the pre-built 1-10 Harakat numerals array', () => {
      expect(HARAKAT_NUMERALS).toHaveLength(10);
      expect(HARAKAT_NUMERALS).toEqual([
        '(۱)',
        '(۲)',
        '(۳)',
        '(۴)',
        '(۵)',
        '(۶)',
        '(۷)',
        '(۸)',
        '(۹)',
        '(۱۰)',
      ]);
    });
  });

  describe('toUrduDigits', () => {
    it('converts single Western ASCII digits 0-9 to Urdu digits', () => {
      expect(toUrduDigits(0)).toBe('۰');
      expect(toUrduDigits(1)).toBe('۱');
      expect(toUrduDigits(2)).toBe('۲');
      expect(toUrduDigits(3)).toBe('۳');
      expect(toUrduDigits(4)).toBe('۴');
      expect(toUrduDigits(5)).toBe('۵');
      expect(toUrduDigits(6)).toBe('۶');
      expect(toUrduDigits(7)).toBe('۷');
      expect(toUrduDigits(8)).toBe('۸');
      expect(toUrduDigits(9)).toBe('۹');
    });

    it('converts multi-digit numbers correctly', () => {
      expect(toUrduDigits(10)).toBe('۱۰');
      expect(toUrduDigits(42)).toBe('۴۲');
      expect(toUrduDigits(1234567890)).toBe('۱۲۳۴۵۶۷۸۹۰');
      expect(toUrduDigits('9876543210')).toBe('۹۸۷۶۵۴۳۲۱۰');
    });

    it('converts negative numbers preserving the negative sign', () => {
      expect(toUrduDigits(-5)).toBe('-۵');
      expect(toUrduDigits(-123)).toBe('-۱۲۳');
      expect(toUrduDigits('-999')).toBe('-۹۹۹');
    });

    it('converts decimal numbers preserving decimal separator', () => {
      expect(toUrduDigits(3.14159)).toBe('۳.۱۴۱۵۹');
      expect(toUrduDigits('123.456')).toBe('۱۲۳.۴۵۶');
      expect(toUrduDigits(-0.75)).toBe('-۰.۷۵');
    });

    it('converts numbers embedded in mixed Urdu and Latin text', () => {
      expect(toUrduDigits('باب 1: صفحہ 45')).toBe('باب ۱: صفحہ ۴۵');
      expect(toUrduDigits('Chapter 12, Page 340')).toBe('Chapter ۱۲, Page ۳۴۰');
      expect(toUrduDigits('Urdu 2026 / Arabic 1447')).toBe('Urdu ۲۰۲۶ / Arabic ۱۴۴۷');
    });

    it('converts Eastern Arabic digits (U+0660..U+0669) to Urdu digits (U+06F0..U+06F9)', () => {
      // Arabic 4 is ٤ (U+0664), Urdu 4 is ۴ (U+06F4)
      // Arabic 5 is ٥ (U+0665), Urdu 5 is ۵ (U+06F5)
      // Arabic 6 is ٦ (U+0666), Urdu 6 is ۶ (U+06F6)
      // Arabic 7 is ٧ (U+0667), Urdu 7 is ۷ (U+06F7)
      expect(toUrduDigits('٠١٢٣٤٥٦٧٨٩')).toBe('۰۱۲۳۴۵۶۷۸۹');
      expect(toUrduDigits('رقم ٤٥٦')).toBe('رقم ۴۵۶');
    });

    it('handles edge cases gracefully', () => {
      expect(toUrduDigits('')).toBe('');
      expect(toUrduDigits('No digits here')).toBe('No digits here');
      expect(toUrduDigits(NaN)).toBe('NaN');
      expect(toUrduDigits(Infinity)).toBe('Infinity');
      expect(toUrduDigits(-Infinity)).toBe('-Infinity');
    });
  });

  describe('toArabicDigits', () => {
    it('converts single Western ASCII digits 0-9 to Arabic digits', () => {
      expect(toArabicDigits(0)).toBe('٠');
      expect(toArabicDigits(1)).toBe('١');
      expect(toArabicDigits(2)).toBe('٢');
      expect(toArabicDigits(3)).toBe('٣');
      expect(toArabicDigits(4)).toBe('٤');
      expect(toArabicDigits(5)).toBe('٥');
      expect(toArabicDigits(6)).toBe('٦');
      expect(toArabicDigits(7)).toBe('٧');
      expect(toArabicDigits(8)).toBe('٨');
      expect(toArabicDigits(9)).toBe('٩');
    });

    it('converts multi-digit numbers correctly', () => {
      expect(toArabicDigits(10)).toBe('١٠');
      expect(toArabicDigits(42)).toBe('٤٢');
      expect(toArabicDigits(1234567890)).toBe('١٢٣٤٥٦٧٨٩٠');
      expect(toArabicDigits('9876543210')).toBe('٩٨٧٦٥٤٣٢١٠');
    });

    it('converts negative numbers and decimals', () => {
      expect(toArabicDigits(-5)).toBe('-٥');
      expect(toArabicDigits(-123)).toBe('-١٢٣');
      expect(toArabicDigits(3.14)).toBe('٣.١٤');
      expect(toArabicDigits('-99.5')).toBe('-٩٩.٥');
    });

    it('converts numbers embedded in text', () => {
      expect(toArabicDigits('الفصل 1: صفحة 45')).toBe('الفصل ١: صفحة ٤٥');
      expect(toArabicDigits('Surah 2, Verse 255')).toBe('Surah ٢, Verse ٢٥٥');
    });

    it('converts Urdu digits (U+06F0..U+06F9) to Arabic digits (U+0660..U+0669)', () => {
      expect(toArabicDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('٠١٢٣٤٥٦٧٨٩');
      expect(toArabicDigits('۴۵۶')).toBe('٤٥٦');
    });

    it('handles edge cases gracefully', () => {
      expect(toArabicDigits('')).toBe('');
      expect(toArabicDigits('No digits')).toBe('No digits');
      expect(toArabicDigits(NaN)).toBe('NaN');
      expect(toArabicDigits(Infinity)).toBe('Infinity');
    });
  });

  describe('toWesternDigits', () => {
    it('converts Urdu digits to Western ASCII 0-9', () => {
      expect(toWesternDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
      expect(toWesternDigits('صفحہ ۴۵')).toBe('صفحہ 45');
    });

    it('converts Eastern Arabic digits to Western ASCII 0-9', () => {
      expect(toWesternDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
      expect(toWesternDigits('صفحة ٤٥')).toBe('صفحة 45');
    });

    it('preserves ASCII digits and non-digit characters', () => {
      expect(toWesternDigits('Page 123 - ۴۵٦')).toBe('Page 123 - 456');
      expect(toWesternDigits('')).toBe('');
    });
  });

  describe('toUrduBracketNumber', () => {
    it('wraps numbers in parentheses with Urdu digits', () => {
      expect(toUrduBracketNumber(1)).toBe('(۱)');
      expect(toUrduBracketNumber(2)).toBe('(۲)');
      expect(toUrduBracketNumber(10)).toBe('(۱۰)');
      expect(toUrduBracketNumber(42)).toBe('(۴۲)');
      expect(toUrduBracketNumber('99')).toBe('(۹۹)');
    });

    it('handles 0 and negative inputs', () => {
      expect(toUrduBracketNumber(0)).toBe('(۰)');
      expect(toUrduBracketNumber(-7)).toBe('(-۷)');
    });
  });

  describe('toUrduFootnoteNumber', () => {
    it('wraps numbers in square brackets with Urdu digits', () => {
      expect(toUrduFootnoteNumber(1)).toBe('[۱]');
      expect(toUrduFootnoteNumber(2)).toBe('[۲]');
      expect(toUrduFootnoteNumber(12)).toBe('[۱۲]');
      expect(toUrduFootnoteNumber(99)).toBe('[۹۹]');
      expect(toUrduFootnoteNumber('345')).toBe('[۳۴۵]');
    });

    it('handles 0 and negative inputs', () => {
      expect(toUrduFootnoteNumber(0)).toBe('[۰]');
      expect(toUrduFootnoteNumber(-1)).toBe('[-۱]');
    });
  });

  describe('formatUrduNumber', () => {
    it('formats numbers with default options (Urdu locale, commas true)', () => {
      expect(formatUrduNumber(0)).toBe('۰');
      expect(formatUrduNumber(5)).toBe('۵');
      expect(formatUrduNumber(12)).toBe('۱۲');
      expect(formatUrduNumber(100)).toBe('۱۰۰');
      expect(formatUrduNumber(1000)).toBe('۱،۰۰۰');
      expect(formatUrduNumber(12345)).toBe('۱۲،۳۴۵');
      expect(formatUrduNumber(123456)).toBe('۱۲۳،۴۵۶');
      expect(formatUrduNumber(1234567)).toBe('۱،۲۳۴،۵۶۷');
      expect(formatUrduNumber(1000000000)).toBe('۱،۰۰۰،۰۰۰،۰۰۰');
    });

    it('formats negative numbers with commas and Urdu digits', () => {
      expect(formatUrduNumber(-1000)).toBe('-۱،۰۰۰');
      expect(formatUrduNumber(-1234567)).toBe('-۱،۲۳۴،۵۶۷');
    });

    it('formats decimal numbers preserving fraction with commas in integer part', () => {
      expect(formatUrduNumber(1234.56)).toBe('۱،۲۳۴.۵۶');
      expect(formatUrduNumber(-98765.4321)).toBe('-۹۸،۷۶۵.۴۳۲۱');
      expect(formatUrduNumber(0.005)).toBe('۰.۰۰۵');
    });

    it('formats without commas when commas: false is specified', () => {
      expect(formatUrduNumber(1000, { commas: false })).toBe('۱۰۰۰');
      expect(formatUrduNumber(1234567, { commas: false })).toBe('۱۲۳۴۵۶۷');
      expect(formatUrduNumber(-1234567.89, { commas: false })).toBe('-۱۲۳۴۵۶۷.۸۹');
    });

    it('formats with Arabic digits when locale: ar is specified', () => {
      expect(formatUrduNumber(1000, { locale: 'ar' })).toBe('١،٠٠٠');
      expect(formatUrduNumber(1234567, { locale: 'ar' })).toBe('١،٢٣٤،٥٦٧');
      expect(formatUrduNumber(1234567, { locale: 'ar', commas: false })).toBe('١٢٣٤٥٦٧');
      expect(formatUrduNumber(-4567.89, { locale: 'ar' })).toBe('-٤،٥٦٧.٨٩');
    });

    it('handles non-finite numbers safely', () => {
      expect(formatUrduNumber(NaN)).toBe('NaN');
      expect(formatUrduNumber(Infinity)).toBe('Infinity');
      expect(formatUrduNumber(-Infinity)).toBe('-Infinity');
    });
  });

  describe('toUrduOrdinalWords', () => {
    it('returns accurate Urdu ordinal words for single digits 1 to 10', () => {
      expect(toUrduOrdinalWords(1)).toBe('پہلا');
      expect(toUrduOrdinalWords(2)).toBe('دوسرا');
      expect(toUrduOrdinalWords(3)).toBe('تیسرا');
      expect(toUrduOrdinalWords(4)).toBe('چوتھا');
      expect(toUrduOrdinalWords(5)).toBe('پانچواں');
      expect(toUrduOrdinalWords(6)).toBe('چھٹا');
      expect(toUrduOrdinalWords(7)).toBe('ساتواں');
      expect(toUrduOrdinalWords(8)).toBe('آٹھواں');
      expect(toUrduOrdinalWords(9)).toBe('نواں');
      expect(toUrduOrdinalWords(10)).toBe('دسواں');
    });

    it('returns accurate Urdu ordinal words for numbers 11 to 20', () => {
      expect(toUrduOrdinalWords(11)).toBe('گیارہواں');
      expect(toUrduOrdinalWords(12)).toBe('بارہواں');
      expect(toUrduOrdinalWords(13)).toBe('تیرہواں');
      expect(toUrduOrdinalWords(14)).toBe('چودہواں');
      expect(toUrduOrdinalWords(15)).toBe('پندرہواں');
      expect(toUrduOrdinalWords(16)).toBe('سولہواں');
      expect(toUrduOrdinalWords(17)).toBe('سترہواں');
      expect(toUrduOrdinalWords(18)).toBe('اٹھارہواں');
      expect(toUrduOrdinalWords(19)).toBe('انیسواں');
      expect(toUrduOrdinalWords(20)).toBe('بیسواں');
    });

    it('returns accurate Urdu ordinal words for key milestone numbers up to 100', () => {
      expect(toUrduOrdinalWords(21)).toBe('اکیسواں');
      expect(toUrduOrdinalWords(25)).toBe('پچیسواں');
      expect(toUrduOrdinalWords(30)).toBe('تیسواں');
      expect(toUrduOrdinalWords(40)).toBe('چالیسواں');
      expect(toUrduOrdinalWords(50)).toBe('پچاسواں');
      expect(toUrduOrdinalWords(60)).toBe('ساٹھواں');
      expect(toUrduOrdinalWords(70)).toBe('سترواں');
      expect(toUrduOrdinalWords(80)).toBe('اسیواں');
      expect(toUrduOrdinalWords(90)).toBe('نوےواں');
      expect(toUrduOrdinalWords(100)).toBe('سوواں');
    });

    it('handles numbers outside 1-100 with standard suffix fallback', () => {
      expect(toUrduOrdinalWords(101)).toBe('۱۰۱واں');
      expect(toUrduOrdinalWords(250)).toBe('۲۵۰واں');
      expect(toUrduOrdinalWords(1000)).toBe('۱۰۰۰واں');
    });

    it('handles non-integer and edge cases', () => {
      expect(toUrduOrdinalWords(1.9)).toBe('پہلا');
      expect(toUrduOrdinalWords(5.2)).toBe('پانچواں');
      expect(toUrduOrdinalWords(0)).toBe('۰واں');
      expect(toUrduOrdinalWords(-5)).toBe('-۵واں');
      expect(toUrduOrdinalWords(NaN)).toBe('NaN');
    });
  });

  describe('toAbjadNumeral', () => {
    it('converts single digit numbers 1 to 9 into Abjad letters', () => {
      expect(toAbjadNumeral(1)).toBe('ا');
      expect(toAbjadNumeral(2)).toBe('ب');
      expect(toAbjadNumeral(3)).toBe('ج');
      expect(toAbjadNumeral(4)).toBe('د');
      expect(toAbjadNumeral(5)).toBe('ہ');
      expect(toAbjadNumeral(6)).toBe('و');
      expect(toAbjadNumeral(7)).toBe('ز');
      expect(toAbjadNumeral(8)).toBe('ح');
      expect(toAbjadNumeral(9)).toBe('ط');
    });

    it('converts tens and composite numbers into correct Abjad sequence', () => {
      expect(toAbjadNumeral(10)).toBe('ی');
      expect(toAbjadNumeral(11)).toBe('یا');
      expect(toAbjadNumeral(12)).toBe('یب');
      expect(toAbjadNumeral(20)).toBe('ک');
      expect(toAbjadNumeral(25)).toBe('کہ');
      expect(toAbjadNumeral(100)).toBe('ق');
    });

    it('handles non-positive and non-finite numbers safely', () => {
      expect(toAbjadNumeral(0)).toBe('0');
      expect(toAbjadNumeral(-5)).toBe('-5');
      expect(toAbjadNumeral(NaN)).toBe('NaN');
    });
  });

  describe('formatPageNumber', () => {
    it('formats page numbers with Urdu digits by default', () => {
      expect(formatPageNumber(1)).toBe('۱');
      expect(formatPageNumber(15)).toBe('۱۵');
      expect(formatPageNumber(42, 'urdu')).toBe('۴۲');
    });

    it('formats page numbers with Arabic digits when requested', () => {
      expect(formatPageNumber(1, 'arabic')).toBe('١');
      expect(formatPageNumber(15, 'arabic')).toBe('١٥');
      expect(formatPageNumber(42, 'arabic')).toBe('٤٢');
    });

    it('formats page numbers with Western digits when requested', () => {
      expect(formatPageNumber(1, 'western')).toBe('1');
      expect(formatPageNumber(15, 'western')).toBe('15');
      expect(formatPageNumber(42, 'western')).toBe('42');
    });

    it('formats page numbers with Abjad letters when requested', () => {
      expect(formatPageNumber(1, 'abjad')).toBe('ا');
      expect(formatPageNumber(2, 'abjad')).toBe('ب');
      expect(formatPageNumber(11, 'abjad')).toBe('یا');
    });

    it('applies decorative wrappers accurately', () => {
      expect(formatPageNumber(5, 'urdu', 'parentheses')).toBe('(۵)');
      expect(formatPageNumber(5, 'arabic', 'parentheses')).toBe('(٥)');
      expect(formatPageNumber(5, 'western', 'parentheses')).toBe('(5)');
      expect(formatPageNumber(5, 'urdu', 'brackets')).toBe('[۵]');
      expect(formatPageNumber(5, 'urdu', 'dashes')).toBe('— ۵ —');
      expect(formatPageNumber(5, 'urdu', 'sanah')).toBe('؍۵');
    });
  });
});

