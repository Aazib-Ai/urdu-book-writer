/**
 * Urdu and Arabic Numerals Utility Module
 *
 * Provides pure, deterministic utility functions for converting and formatting
 * numbers between Western ASCII digits, Eastern Persian/Urdu digits (U+06F0..U+06F9),
 * and Eastern Arabic digits (U+0660..U+0669).
 */

/**
 * Mapping of ASCII digits (0-9) to Urdu / Eastern Persian digits (U+06F0..U+06F9).
 */
export const URDU_DIGITS: readonly string[] = [
  '۰', // U+06F0
  '۱', // U+06F1
  '۲', // U+06F2
  '۳', // U+06F3
  '۴', // U+06F4
  '۵', // U+06F5
  '۶', // U+06F6
  '۷', // U+06F7
  '۸', // U+06F8
  '۹', // U+06F9
] as const;

/**
 * Mapping of ASCII digits (0-9) to Eastern Arabic digits (U+0660..U+0669).
 */
export const ARABIC_DIGITS: readonly string[] = [
  '٠', // U+0660
  '١', // U+0661
  '٢', // U+0662
  '٣', // U+0663
  '٤', // U+0664
  '٥', // U+0665
  '٦', // U+0666
  '٧', // U+0667
  '٨', // U+0668
  '٩', // U+0669
] as const;

/**
 * Quick lookup array for bracketed Harakat numerals (1 to 10).
 */
export const HARAKAT_NUMERALS: readonly string[] = [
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
] as const;

/**
 * Options for formatting Urdu numbers.
 */
export interface FormatUrduNumberOptions {
  /**
   * Target locale digit style.
   * 'ur': Urdu / Eastern Persian digits (default)
   * 'ar': Eastern Arabic digits
   */
  locale?: 'ur' | 'ar';
  /**
   * Whether to include thousands separator commas (U+060C '،').
   * Default: true
   */
  commas?: boolean;
}

/**
 * Converts Western ASCII digits (0-9) and Eastern Arabic digits (٠-٩) in a string or number
 * into Eastern Persian/Urdu digits (۰۱۲۳۴۵۶۷۸۹, U+06F0..U+06F9).
 * Non-digit characters are preserved as-is.
 *
 * @param val Number or string containing digits to convert
 * @returns String with all digits converted to Urdu numerals
 */
export function toUrduDigits(val: number | string): string {
  const str = String(val);
  return str.replace(/[\d\u0660-\u0669]/g, (match) => {
    const charCode = match.charCodeAt(0);
    // ASCII digits '0'-'9' (0x30 - 0x39)
    if (charCode >= 0x30 && charCode <= 0x39) {
      return URDU_DIGITS[charCode - 0x30] ?? match;
    }
    // Eastern Arabic digits '٠'-'٩' (0x0660 - 0x0669)
    if (charCode >= 0x0660 && charCode <= 0x0669) {
      return URDU_DIGITS[charCode - 0x0660] ?? match;
    }
    return match;
  });
}

/**
 * Converts Western ASCII digits (0-9) and Urdu digits (۰-۹) in a string or number
 * into Eastern Arabic digits (٠١٢٣٤٥٦٧٨٩, U+0660..U+0669).
 * Non-digit characters are preserved as-is.
 *
 * @param val Number or string containing digits to convert
 * @returns String with all digits converted to Arabic numerals
 */
export function toArabicDigits(val: number | string): string {
  const str = String(val);
  return str.replace(/[\d\u06F0-\u06F9]/g, (match) => {
    const charCode = match.charCodeAt(0);
    // ASCII digits '0'-'9' (0x30 - 0x39)
    if (charCode >= 0x30 && charCode <= 0x39) {
      return ARABIC_DIGITS[charCode - 0x30] ?? match;
    }
    // Urdu digits '۰'-'۹' (0x06F0 - 0x06F9)
    if (charCode >= 0x06f0 && charCode <= 0x06f9) {
      return ARABIC_DIGITS[charCode - 0x06f0] ?? match;
    }
    return match;
  });
}

/**
 * Converts Western digits or Urdu digits into Western ASCII digits (0-9).
 * Non-digit characters are preserved as-is.
 *
 * @param val Number or string containing digits to convert
 * @returns String with all digits normalized to Western ASCII 0-9
 */
export function toWesternDigits(val: number | string): string {
  const str = String(val);
  return str.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (match) => {
    const charCode = match.charCodeAt(0);
    if (charCode >= 0x0660 && charCode <= 0x0669) {
      return String(charCode - 0x0660);
    }
    if (charCode >= 0x06f0 && charCode <= 0x06f9) {
      return String(charCode - 0x06f0);
    }
    return match;
  });
}

/**
 * Wraps the Urdu digit representation of a number or string in parentheses.
 * E.g., 1 -> "(۱)", "25" -> "(۲۵)".
 *
 * @param val Number or string
 * @returns Bracketed Urdu numeral
 */
export function toUrduBracketNumber(val: number | string): string {
  return `(${toUrduDigits(val)})`;
}

/**
 * Wraps the Urdu digit representation of a number or string in square brackets for footnotes.
 * E.g., 1 -> "[۱]", 12 -> "[۱۲]".
 *
 * @param val Number or string
 * @returns Footnote-formatted Urdu numeral
 */
export function toUrduFootnoteNumber(val: number | string): string {
  return `[${toUrduDigits(val)}]`;
}

/**
 * Formats a number with Urdu commas ('،', U+060C) and converts the result to Urdu or Arabic digits.
 *
 * @param val Number to format
 * @param options Configuration options for locale and comma separators
 * @returns Formatted numeral string
 */
export function formatUrduNumber(val: number, options?: FormatUrduNumberOptions): string {
  const { locale = 'ur', commas = true } = options ?? {};

  if (!Number.isFinite(val)) {
    return String(val);
  }

  const isNegative = val < 0 || Object.is(val, -0);
  const parts = Math.abs(val).toString().split('.');
  const intPart = parts[0] ?? '0';
  const fracPart = parts[1];

  const formattedInt = commas ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '،') : intPart;

  const combined = fracPart !== undefined ? `${formattedInt}.${fracPart}` : formattedInt;
  const withSign = isNegative ? `-${combined}` : combined;

  return locale === 'ar' ? toArabicDigits(withSign) : toUrduDigits(withSign);
}

/**
 * Urdu ordinal words lookup table for numbers 1 to 100.
 */
const URDU_ORDINALS: Readonly<Record<number, string>> = {
  1: 'پہلا',
  2: 'دوسرا',
  3: 'تیسرا',
  4: 'چوتھا',
  5: 'پانچواں',
  6: 'چھٹا',
  7: 'ساتواں',
  8: 'آٹھواں',
  9: 'نواں',
  10: 'دسواں',
  11: 'گیارہواں',
  12: 'بارہواں',
  13: 'تیرہواں',
  14: 'چودہواں',
  15: 'پندرہواں',
  16: 'سولہواں',
  17: 'سترہواں',
  18: 'اٹھارہواں',
  19: 'انیسواں',
  20: 'بیسواں',
  21: 'اکیسواں',
  22: 'بائیسواں',
  23: 'تئیسواں',
  24: 'چوبیسواں',
  25: 'پچیسواں',
  26: 'چھبیسواں',
  27: 'ستائیسواں',
  28: 'اٹھائیسواں',
  29: 'انتیسواں',
  30: 'تیسواں',
  31: 'اکتیسواں',
  32: 'بتیسواں',
  33: 'تینتیسواں',
  34: 'چونتیسواں',
  35: 'پینتیسواں',
  36: 'چھتیسواں',
  37: 'سینتیسواں',
  38: 'اڑتیسواں',
  39: 'انتالیسواں',
  40: 'چالیسواں',
  41: 'اکتالیسواں',
  42: 'بیالیسواں',
  43: 'تینتالیسواں',
  44: 'چوالیسواں',
  45: 'پینتالیسواں',
  46: 'چھیاسواں',
  47: 'سینتالیسواں',
  48: 'اڑتالیسواں',
  49: 'انچاسواں',
  50: 'پچاسواں',
  51: 'اکیاونواں',
  52: 'باونواں',
  53: 'ترپنواں',
  54: 'چونواں',
  55: 'پچپنواں',
  56: 'چھپنواں',
  57: 'ستاونواں',
  58: 'اٹھاونواں',
  59: 'انسٹھواں',
  60: 'ساٹھواں',
  61: 'اکسٹھواں',
  62: 'باسٹھواں',
  63: 'تریسٹھواں',
  64: 'چونسٹھواں',
  65: 'پینسٹھواں',
  66: 'چھیاسٹھواں',
  67: 'سڑسٹھواں',
  68: 'اڑسٹھواں',
  69: 'انہترواں',
  70: 'سترواں',
  71: 'اکہترواں',
  72: 'بہترواں',
  73: 'تہترواں',
  74: 'چوہترواں',
  75: 'پچھترواں',
  76: 'چھہترواں',
  77: 'ستترواں',
  78: 'اٹھہترواں',
  79: 'اناسیواں',
  80: 'اسیواں',
  81: 'اکیاسیواں',
  82: 'بیاسیواں',
  83: 'تراسیواں',
  84: 'چوراسیواں',
  85: 'پچاسیواں',
  86: 'چھیاسیواں',
  87: 'ستاسیواں',
  88: 'اٹھاسیواں',
  89: 'نواسیواں',
  90: 'نوےواں',
  91: 'اکیانوےواں',
  92: 'بانوےواں',
  93: 'ترانوےواں',
  94: 'چورانوےواں',
  95: 'پچانوےواں',
  96: 'چھیانوےواں',
  97: 'ستانوےواں',
  98: 'اٹھانوےواں',
  99: 'ننانوےواں',
  100: 'سوواں',
};

/**
 * Converts a positive integer into its corresponding Urdu ordinal word representation.
 * E.g., 1 -> 'پہلا', 2 -> 'دوسرا', ..., 10 -> 'دسواں'.
 * For values outside 1-100, appends the standard Urdu ordinal suffix 'واں' to the Urdu numeral.
 *
 * @param val Positive integer to convert
 * @returns Urdu ordinal word
 */
export function toUrduOrdinalWords(val: number): string {
  if (!Number.isFinite(val)) {
    return String(val);
  }

  const rounded = Math.floor(val);
  const known = URDU_ORDINALS[rounded];
  if (known) {
    return known;
  }

  // Fallback for numbers beyond 100 or non-standard values
  return `${toUrduDigits(rounded)}واں`;
}

/**
 * Converts a positive integer (1 to 1999) into its traditional Abjad / Hijai numeral string.
 * Commonly used for prefaces, introductions, and front matter in Urdu & Arabic publications.
 * E.g., 1 -> 'ا', 2 -> 'ب', ..., 11 -> 'یا', 25 -> 'کہ'.
 *
 * @param val Positive integer to convert
 * @returns Abjad numeral string
 */
export function toAbjadNumeral(val: number): string {
  if (!Number.isFinite(val) || val <= 0) {
    return String(val);
  }

  let num = Math.floor(val);
  let result = '';

  const thousands: [number, string][] = [[1000, 'غ']];
  const hundreds: [number, string][] = [
    [900, 'ظ'],
    [800, 'ض'],
    [700, 'ذ'],
    [600, 'خ'],
    [500, 'ث'],
    [400, 'ت'],
    [300, 'ش'],
    [200, 'ر'],
    [100, 'ق'],
  ];
  const tens: [number, string][] = [
    [90, 'ص'],
    [80, 'ف'],
    [70, 'ع'],
    [60, 'س'],
    [50, 'ن'],
    [40, 'م'],
    [30, 'ل'],
    [20, 'ک'],
    [10, 'ی'],
  ];
  const units: [number, string][] = [
    [9, 'ط'],
    [8, 'ح'],
    [7, 'ز'],
    [6, 'و'],
    [5, 'ہ'],
    [4, 'د'],
    [3, 'ج'],
    [2, 'ب'],
    [1, 'ا'],
  ];

  for (const [v, char] of thousands) {
    while (num >= v) {
      result += char;
      num -= v;
    }
  }

  for (const [v, char] of hundreds) {
    if (num >= v) {
      result += char;
      num -= v;
    }
  }

  for (const [v, char] of tens) {
    if (num >= v) {
      result += char;
      num -= v;
    }
  }

  for (const [v, char] of units) {
    if (num >= v) {
      result += char;
      num -= v;
    }
  }

  return result || String(val);
}

export type PageNumberStyle = 'urdu' | 'arabic' | 'western' | 'abjad';
export type PageNumberDecoration = 'none' | 'parentheses' | 'brackets' | 'dashes' | 'sanah';

/**
 * Formats a page number with the requested numeral style and optional decorative wrapper.
 *
 * @param num Logical page number (integer)
 * @param style Numeral system ('urdu' | 'arabic' | 'western' | 'abjad')
 * @param decoration Optional wrapper ('none' | 'parentheses' | 'brackets' | 'dashes' | 'sanah')
 * @returns Formatted page number string
 */
export function formatPageNumber(
  num: number,
  style: PageNumberStyle = 'urdu',
  decoration: PageNumberDecoration = 'none',
): string {
  let base: string;
  switch (style) {
    case 'urdu':
      base = toUrduDigits(num);
      break;
    case 'arabic':
      base = toArabicDigits(num);
      break;
    case 'western':
      base = String(num);
      break;
    case 'abjad':
      base = toAbjadNumeral(num);
      break;
    default:
      base = toUrduDigits(num);
  }

  switch (decoration) {
    case 'parentheses':
      return `(${base})`;
    case 'brackets':
      return `[${base}]`;
    case 'dashes':
      return `— ${base} —`;
    case 'sanah':
      return `؍${base}`;
    case 'none':
    default:
      return base;
  }
}

