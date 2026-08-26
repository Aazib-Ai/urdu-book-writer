import {
  toUrduDigits,
  toArabicDigits,
  toWesternDigits,
  toAbjadNumeral,
  formatPageNumber,
  PageNumberStyle,
  PageNumberDecoration,
} from '../../../utils/numerals';

export function toEasternArabic(num: number): string {
  return toUrduDigits(num);
}

export function toTrueArabic(num: number): string {
  return toArabicDigits(num);
}

export {
  toUrduDigits,
  toArabicDigits,
  toWesternDigits,
  toAbjadNumeral,
  formatPageNumber,
  PageNumberStyle,
  PageNumberDecoration,
};

