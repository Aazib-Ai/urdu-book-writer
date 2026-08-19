/**
 * Normalizes text for search indexing and matching, specifically tailored for
 * Urdu and Arabic script, diacritics, and mixed numerals.
 */

export interface TextNormalizationOptions {
  caseSensitive?: boolean;
  normalizeDiacritics?: boolean;
  normalizeVariants?: boolean;
  normalizeDigits?: boolean;
  collapseWhitespace?: boolean;
}

export interface NormalizedCharMap {
  normalized: string;
  normToOrigIndex: number[];
  origToNormIndex: number[];
}

const easternDigits: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

/**
 * Checks if a character is an Arabic/Urdu diacritic (Harkat / Tashkeel / Quranic mark).
 */
export function isArabicDiacritic(char: string): boolean {
  return /[\u064B-\u065F\u0670\u06D6-\u06ED\u0610-\u061A\u08F0-\u08FF]/.test(char);
}

/**
 * Builds a normalized version of text along with 1-to-1 index maps between
 * original code-point offsets and normalized offsets.
 */
export function buildNormalizedCharMap(
  text: string,
  options: TextNormalizationOptions = {}
): NormalizedCharMap {
  const {
    caseSensitive = false,
    normalizeDiacritics = true,
    normalizeVariants = true,
    normalizeDigits = true,
    collapseWhitespace = false,
  } = options;

  if (!text) {
    return { normalized: '', normToOrigIndex: [], origToNormIndex: [] };
  }

  const codePoints = Array.from(text);
  const normChars: string[] = [];
  const normToOrigIndex: number[] = [];
  const origToNormIndex: number[] = new Array(codePoints.length).fill(-1);

  let lastWasWhitespace = false;

  for (let origIdx = 0; origIdx < codePoints.length; origIdx++) {
    const rawChar = codePoints[origIdx]!;

    if (normalizeDiacritics && isArabicDiacritic(rawChar)) {
      origToNormIndex[origIdx] = normChars.length > 0 ? normChars.length - 1 : -1;
      continue;
    }

    let char = rawChar;

    if (!caseSensitive) {
      char = char.toLowerCase();
    }

    if (normalizeDigits && easternDigits[char]) {
      char = easternDigits[char]!;
    }

    if (normalizeVariants) {
      if (/[آأإٱٲٳ]/.test(char)) char = 'ا';
      else if (/[يىے]/.test(char)) char = 'ی';
      else if (/[كڪ]/.test(char)) char = 'ک';
      else if (/[ةهۃ]/.test(char)) char = 'ہ';
    }

    if (collapseWhitespace) {
      if (/\s/.test(char)) {
        if (lastWasWhitespace) {
          origToNormIndex[origIdx] = normChars.length - 1;
          continue;
        }
        char = ' ';
        lastWasWhitespace = true;
      } else {
        lastWasWhitespace = false;
      }
    }

    const normIdx = normChars.length;
    normChars.push(char);
    normToOrigIndex.push(origIdx);
    origToNormIndex[origIdx] = normIdx;
  }

  return {
    normalized: normChars.join(''),
    normToOrigIndex,
    origToNormIndex,
  };
}

/**
 * Normalizes text with configurable options.
 */
export function normalizeTextWithOptions(
  text: string,
  options?: TextNormalizationOptions
): string {
  return buildNormalizedCharMap(text, options).normalized;
}

/**
 * Normalizes text for search indexing and matching, specifically tailored for
 * Urdu and Arabic script, diacritics, and mixed numerals.
 */
export function normalizeSearchText(text: string): string {
  if (!text) return '';
  return normalizeTextWithOptions(text, {
    caseSensitive: false,
    normalizeDiacritics: true,
    normalizeVariants: true,
    normalizeDigits: true,
    collapseWhitespace: true,
  });
}

/**
 * Checks if candidate text matches the search query after normalization.
 */
export function matchesSearchQuery(candidate: string, query: string): boolean {
  const normalizedCandidate = normalizeSearchText(candidate);
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) return true;
  return normalizedCandidate.includes(normalizedQuery);
}

/**
 * Segments text into Urdu/Arabic words according to typography rules.
 * Treats whitespace and Zero-Width Non-Joiner (ZWNJ: \u200C) as word boundaries.
 * Punctuation and symbols are stripped.
 */
export function segmentWords(text: string): string[] {
  if (!text || text.trim() === '') return [];

  const rawTokens = text.split(
    /[\s\u200C\u200D۔،؛؟!,;:?"'()\[\]{}«»<>\/\\~`@#$%^&*+=|_\-]+/
  );

  return rawTokens.filter((token) => {
    return /[\p{L}\p{N}\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/u.test(
      token
    );
  });
}

/**
 * Segments text into visual grapheme clusters.
 * Combining marks and diacritics remain attached to their base letters.
 */
export function segmentGraphemes(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('ur', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text)).map((s) => s.segment);
  }
  const matches = text.match(/[\P{M}\u200C\u200D](?:\p{M}|\u200C|\u200D)*/gu);
  return matches ? Array.from(matches) : Array.from(text);
}

