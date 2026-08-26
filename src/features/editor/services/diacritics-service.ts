export const DIACRITICS = {
  ZABAR: '\u064E',
  ZER: '\u0650',
  PESH: '\u064F',
  TASHDEED: '\u0651',
  JAZM: '\u0652',
  KHADA_ZABAR: '\u0670',
  KHADI_ZER: '\u0656',
  ULTA_PESH: '\u0657',
  DO_ZABAR: '\u064B',
  DO_ZER: '\u064D',
  DO_PESH: '\u064C',
  HAMZA_ABOVE: '\u0654',
};

const DIACRITICS_SET = new Set(Object.values(DIACRITICS));

export interface DecomposedSegment {
  baseChar: string;
  diacritics: string[];
}

export function decomposeWord(word: string): DecomposedSegment[] {
  const segments: DecomposedSegment[] = [];
  for (const char of word) {
    if (DIACRITICS_SET.has(char)) {
      const lastSegment = segments[segments.length - 1];
      if (lastSegment) {
        lastSegment.diacritics.push(char);
      } else {
        segments.push({ baseChar: '', diacritics: [char] });
      }
    } else {
      segments.push({ baseChar: char, diacritics: [] });
    }
  }
  return segments;
}

export function composeWord(segments: DecomposedSegment[]): string {
  return segments.map(s => s.baseChar + s.diacritics.join('')).join('');
}

export function setDiacriticAt(
  word: string,
  charIndex: number,
  diacriticChar: string,
  mode: 'add' | 'remove' | 'toggle' = 'add'
): string {
  const segments = decomposeWord(word);
  if (charIndex < 0 || charIndex >= segments.length) return word;

  const segment = segments[charIndex];
  if (!segment) return word;

  const hasDiacritic = segment.diacritics.includes(diacriticChar);

  if (mode === 'add' && !hasDiacritic) {
    segment.diacritics.push(diacriticChar);
  } else if (mode === 'remove' && hasDiacritic) {
    segment.diacritics = segment.diacritics.filter(d => d !== diacriticChar);
  } else if (mode === 'toggle') {
    if (hasDiacritic) {
      segment.diacritics = segment.diacritics.filter(d => d !== diacriticChar);
    } else {
      segment.diacritics.push(diacriticChar);
    }
  }

  return composeWord(segments);
}

export function stripDiacritics(text: string): string {
  return text.split('').filter(char => !DIACRITICS_SET.has(char)).join('');
}

const VOCALIZATION_DICT: Record<string, string> = {
  'بسم الله': 'بِسْمِ اللَّهِ',
  'الحمد لله': 'الْحَمْدُ لِلَّهِ',
  'محمد': 'مُحَمَّدٌ',
  'رسول الله': 'رَسُولُ اللَّهِ',
  'صلى الله عليه وسلم': 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
  'رضي الله عنه': 'رَضِيَ اللَّهُ عَنْهُ',
  'رحمه الله': 'رَحِمَهُ اللَّهُ',
  'استغفر الله': 'أَسْتَغْفِرُ اللَّهَ',
  'سبحان الله': 'سُبْحَانَ اللَّهِ',
  'لا اله الا الله': 'لَا إِلَهَ إِلَّا اللَّهُ',
  'السلام عليكم ورحمة الله وبركاته': 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  'الجواب وبالله التوفيق': 'الْجَوَابُ وَبِاللَّهِ التَّوْفِيقُ',
  'الجواب وبالله التوفیق': 'الْجَوَابُ وَبِاللَّهِ التَّوْفِيقُ',
  'جزاك الله خيرا': 'جَزَاكَ اللَّهُ خَيْرًا',
  'ان شاء الله': 'إِنْ شَاءَ اللَّهُ',
  'ما شاء الله': 'مَا شَاءَ اللَّهُ',
  'تبارك الله': 'تَبَارَكَ اللَّهُ',
};

export function autoVocalize(text: string): string {
  let vocalizedText = text;
  const phrases = Object.keys(VOCALIZATION_DICT).sort((a, b) => b.length - a.length);

  for (const phrase of phrases) {
    const vocalized = VOCALIZATION_DICT[phrase];
    if (vocalized) {
      const regex = new RegExp(phrase.replace(/\s+/g, '\\s+'), 'g');
      vocalizedText = vocalizedText.replace(regex, vocalized);
    }
  }
  
  return vocalizedText;
}

export const DiacriticsService = {
  decompose: (word: string): string[] => {
    return decomposeWord(word).map(s => s.baseChar + s.diacritics.join(''));
  },
  decomposeWord,
  composeWord,
  setDiacriticAt,
  stripDiacritics,
  autoVocalize,
  autoTashkeel: (word: string): string => autoVocalize(word),
};

