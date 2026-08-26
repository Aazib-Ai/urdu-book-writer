import {
  decomposeWord,
  composeWord,
  setDiacriticAt,
  stripDiacritics,
  autoVocalize,
  DIACRITICS
} from '../diacritics-service';

describe('Diacritics Service', () => {
  it('should decompose a word into base characters and diacritics', () => {
    const word = 'مُحَمَّد';
    const segments = decomposeWord(word);
    
    expect(segments).toEqual([
      { baseChar: 'م', diacritics: [DIACRITICS.PESH] },
      { baseChar: 'ح', diacritics: [DIACRITICS.ZABAR] },
      { baseChar: 'م', diacritics: [DIACRITICS.ZABAR, DIACRITICS.TASHDEED] },
      { baseChar: 'د', diacritics: [] },
    ]);
  });

  it('should compose a decomposed word back into a string', () => {
    const segments = [
      { baseChar: 'م', diacritics: [DIACRITICS.PESH] },
      { baseChar: 'ح', diacritics: [DIACRITICS.ZABAR] },
      { baseChar: 'م', diacritics: [DIACRITICS.ZABAR, DIACRITICS.TASHDEED] },
      { baseChar: 'د', diacritics: [] },
    ];
    
    const word = composeWord(segments);
    expect(word).toBe('مُحَمَّد');
  });

  it('should add a diacritic at a specific index', () => {
    const word = 'محمد';
    const newWord = setDiacriticAt(word, 0, DIACRITICS.PESH, 'add');
    expect(newWord).toBe('مُحمد');
  });

  it('should remove a diacritic at a specific index', () => {
    const word = 'مُحمد';
    const newWord = setDiacriticAt(word, 0, DIACRITICS.PESH, 'remove');
    expect(newWord).toBe('محمد');
  });

  it('should toggle a diacritic at a specific index', () => {
    let word = 'محمد';
    word = setDiacriticAt(word, 0, DIACRITICS.PESH, 'toggle');
    expect(word).toBe('مُحمد');
    
    word = setDiacriticAt(word, 0, DIACRITICS.PESH, 'toggle');
    expect(word).toBe('محمد');
  });

  it('should strip all diacritics from text', () => {
    const text = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ';
    const stripped = stripDiacritics(text);
    expect(stripped).toBe('بسم الله الرحمن الرحيم');
  });

  it('should auto vocalize recognized phrases', () => {
    const text = 'الحمد لله رب العالمين';
    const vocalized = autoVocalize(text);
    expect(vocalized).toContain('الْحَمْدُ لِلَّهِ');
    
    const text2 = 'جزاك الله خيرا';
    expect(autoVocalize(text2)).toBe('جَزَاكَ اللَّهُ خَيْرًا');
  });
});
