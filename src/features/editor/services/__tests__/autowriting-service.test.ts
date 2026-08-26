import {
  getContinuations,
  elevateToFormalUrdu,
  getScholarlyTemplates,
  formatAsAyahOrHadith,
} from '../autowriting-service';

describe('Auto-Writing Service', () => {
  it('should get continuations based on context text', () => {
    expect(getContinuations('قال رسول الله')).toEqual(['صلى الله عليه وسلم']);
    expect(getContinuations('بسم الله')).toEqual(['الرحمن الرحيم']);
    expect(getContinuations('random text')).toEqual([]);
  });

  it('should elevate informal Urdu to formal scholarly Urdu', () => {
    const informal = 'بات یہ ہے کہ میں نے کہا یہ اچھا ہے';
    const formal = elevateToFormalUrdu(informal);
    expect(formal).toBe('امرِ واقعہ یہ ہے کہ راقم الحروف نے عرض کیا یہ مستحسن ہے');
  });

  it('should return scholarly templates', () => {
    const templates = getScholarlyTemplates();
    expect(templates.length).toBeGreaterThan(0);
    expect(templates[0]?.id).toBe('fatwa-base');
  });

  it('should format text as Ayah or Hadith', () => {
    const formatted = formatAsAyahOrHadith('الحمد لله', 'سب تعریف اللہ کے لیے ہے', 'الفاتحة: 2');
    expect(formatted).toBe('﴿الحمد لله﴾\nترجمہ: سب تعریف اللہ کے لیے ہے\n(الفاتحة: 2)');
    
    const noRef = formatAsAyahOrHadith('الحمد لله', 'سب تعریف اللہ کے لیے ہے');
    expect(noRef).toBe('﴿الحمد لله﴾\nترجمہ: سب تعریف اللہ کے لیے ہے');
  });
});
