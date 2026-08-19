import { BUNDLED_FONTS } from '../../../domain/fonts/bundled-catalog';

describe('Bundled Fonts Catalog', () => {
  it('has all required fonts from ADR-0003', () => {
    const fontNames = BUNDLED_FONTS.map((f) => f.name);

    // Nastaliq
    expect(fontNames).toContain('Gulzar');
    expect(fontNames).toContain('Noto Nastaliq Urdu');
    expect(fontNames).toContain('Mehr Nastaliq Web');
    expect(fontNames).toContain('Nafees Nastaleeq');

    // Naskh
    expect(fontNames).toContain('Amiri');
    expect(fontNames).toContain('Amiri Quran');
    expect(fontNames).toContain('Scheherazade New');
    expect(fontNames).toContain('Noto Naskh Arabic');
    expect(fontNames).toContain('Lateef');

    // UI
    expect(fontNames).toContain('Vazirmatn');
    expect(fontNames).toContain('Noto Sans Arabic');

    // Display
    expect(fontNames).toContain('Aref Ruqaa');
    expect(fontNames).toContain('Reem Kufi');
    expect(fontNames).toContain('PakType Khat-e-Suls');
    expect(fontNames).toContain('Lalezar');

    // Quranic
    expect(fontNames).toContain('KFGQPC Uthman Taha Naskh');
  });

  it('has no missing licenses', () => {
    for (const font of BUNDLED_FONTS) {
      expect(font.license).toBeDefined();
      expect(font.embeddingPermission).toBe('installable');
    }
  });
});
