import { resolveParagraphStyle, resolveCharacterStyle, detectCycle, StyleCache } from '../cascade';
import { StyleSheet, NamedStyle } from '../index';

describe('Style Cascade Engine', () => {
  let styleSheet: StyleSheet;
  let cache: StyleCache;

  beforeEach(() => {
    cache = {
      resolvedParagraphStyles: new Map(),
      resolvedCharacterStyles: new Map(),
    };

    styleSheet = {
      id: 'sheet-1',
      styles: {
        base: {
          id: 'base',
          name: 'Base',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'BaseFont',
            fontSize: 14,
            direction: 'rtl',
          },
        },
        heading: {
          id: 'heading',
          name: 'Heading',
          type: 'paragraph',
          basedOnId: 'base',
          paragraphProperties: {
            fontSize: 24,
            fontWeight: 'bold',
          },
        },
        subheading: {
          id: 'subheading',
          name: 'Subheading',
          type: 'paragraph',
          basedOnId: 'heading',
          paragraphProperties: {
            fontSize: 20,
            fontStyle: 'italic',
          },
        },
        cycle1: {
          id: 'cycle1',
          name: 'Cycle 1',
          type: 'paragraph',
          basedOnId: 'cycle2',
        },
        cycle2: {
          id: 'cycle2',
          name: 'Cycle 2',
          type: 'paragraph',
          basedOnId: 'cycle1',
        },
      },
    };
  });

  it('detects cycles in style inheritance', () => {
    expect(detectCycle('cycle1', styleSheet)).toBe(true);
    expect(detectCycle('cycle2', styleSheet)).toBe(true);
    expect(detectCycle('heading', styleSheet)).toBe(false);
  });

  it('resolves paragraph style with deep inheritance', () => {
    const resolved = resolveParagraphStyle('subheading', styleSheet, undefined, cache);
    expect(resolved).toEqual(
      expect.objectContaining({
        fontFamily: 'BaseFont',
        fontSize: 20,
        fontWeight: 'bold',
        fontStyle: 'italic',
        direction: 'rtl',
      }),
    );
  });

  it('returns fallback style for cyclic inheritance', () => {
    const resolved = resolveParagraphStyle('cycle1', styleSheet, undefined, cache);
    expect(resolved.fontFamily).toBe('system-ui');
  });

  it('caches resolved styles', () => {
    resolveParagraphStyle('subheading', styleSheet, undefined, cache);
    expect(cache.resolvedParagraphStyles.has('subheading')).toBe(true);

    // Modify the base style without clearing cache (simulating cache hit)
    styleSheet.styles.base!.paragraphProperties!.fontSize = 100;
    const resolvedAgain = resolveParagraphStyle('subheading', styleSheet, undefined, cache);
    expect(resolvedAgain.fontSize).toBe(20); // Subheading overrides it anyway

    const resolvedHeading = resolveParagraphStyle('heading', styleSheet, undefined, cache);
    // Heading was not cached, so it reads the updated base
    expect(resolvedHeading.fontSize).toBe(24);
  });
});
