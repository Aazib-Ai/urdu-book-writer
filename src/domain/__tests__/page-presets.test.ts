import { PAGE_SIZE_PRESETS, getPagePresetById } from '../page-presets';
import { TYPOGRAPHY_THEME_PRESETS, getTypographyThemeById } from '../typography-presets';

describe('page-presets domain', () => {
  it('contains all 6 Pakistani press presets required by ADR-0004', () => {
    const ids = PAGE_SIZE_PRESETS.map((p) => p.id);
    expect(ids).toContain('demy-8vo');
    expect(ids).toContain('crown-4to');
    expect(ids).toContain('royal-8vo');
    expect(ids).toContain('crown-8vo');
    expect(ids).toContain('a4');
    expect(ids).toContain('a5');
    expect(PAGE_SIZE_PRESETS).toHaveLength(6);
  });

  it('has valid positive dimensions and margins for all presets', () => {
    for (const preset of PAGE_SIZE_PRESETS) {
      expect(preset.widthMm).toBeGreaterThan(0);
      expect(preset.heightMm).toBeGreaterThan(0);
      expect(preset.config.trimWidth).toBeGreaterThan(0);
      expect(preset.config.trimHeight).toBeGreaterThan(0);
      expect(preset.config.marginInner).toBeGreaterThan(0);
      expect(preset.config.marginOuter).toBeGreaterThan(0);
      expect(preset.config.marginTop).toBeGreaterThan(0);
      expect(preset.config.marginBottom).toBeGreaterThan(0);
      expect(preset.config.bleed).toBeGreaterThan(0);
    }
  });

  it('getPagePresetById retrieves preset by id or defaults gracefully', () => {
    const demy = getPagePresetById('demy-8vo');
    expect(demy.id).toBe('demy-8vo');
    expect(demy.widthMm).toBe(140);
    expect(demy.heightMm).toBe(216);

    // Fallback
    const fallback = getPagePresetById(
      'non-existent' as unknown as import('../page-presets').PagePresetId,
    );
    expect(fallback.id).toBe('demy-8vo');
  });
});

describe('typography-presets domain', () => {
  it('contains all required typography presets', () => {
    const ids = TYPOGRAPHY_THEME_PRESETS.map((t) => t.id);
    expect(ids).toContain('classic-nastaliq');
    expect(ids).toContain('scholarly-naskh');
    expect(ids).toContain('modern-nastaliq');
  });

  it('each preset has valid styleSheet with body, heading1, heading2 styles', () => {
    for (const theme of TYPOGRAPHY_THEME_PRESETS) {
      expect(theme.styleSheet.styles).toBeDefined();
      expect(theme.styleSheet.styles.body).toBeDefined();
      expect(theme.styleSheet.styles.heading1).toBeDefined();
      expect(theme.styleSheet.styles.heading2).toBeDefined();
      expect(theme.fontFamily).toBeTruthy();
    }
  });

  it('getTypographyThemeById retrieves preset or defaults gracefully', () => {
    const classic = getTypographyThemeById('classic-nastaliq');
    expect(classic.id).toBe('classic-nastaliq');

    const fallback = getTypographyThemeById(
      'unknown' as unknown as import('../typography-presets').TypographyThemeId,
    );
    expect(fallback.id).toBe('classic-nastaliq');
  });
});
