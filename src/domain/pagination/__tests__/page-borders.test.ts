import { generateBorderVectors, PAGE_BORDER_PRESETS } from '../page-borders';
import { BoundingBox } from '../page-scene';
import { Points } from '../../units';

describe('page-borders', () => {
  const dummyTrimBox: BoundingBox = {
    x: 0 as Points,
    y: 0 as Points,
    width: 400 as Points,
    height: 600 as Points,
  };

  it('generates no vectors for "none" style', () => {
    const result = generateBorderVectors('none', dummyTrimBox);
    expect(result.lines).toHaveLength(0);
    expect(result.shapes).toHaveLength(0);
  });

  it('generates correct preset for islamic-arabesque', () => {
    const result = generateBorderVectors('islamic-arabesque', dummyTrimBox);
    // 2 rects (4 lines each) -> 8 lines
    expect(result.lines).toHaveLength(8);
    // 4 corner stars -> 4 shapes
    expect(result.shapes).toHaveLength(4);
    expect(result.shapes[0]?.type).toBe('star');
  });

  it('generates correct preset for royal-floral', () => {
    const result = generateBorderVectors('royal-floral', dummyTrimBox);
    // 1 rect (4 lines)
    expect(result.lines).toHaveLength(4);
    // 4 corner circles -> 4 shapes
    expect(result.shapes).toHaveLength(4);
    expect(result.shapes[0]?.type).toBe('circle');
  });

  it('generates correct preset for gilded-arch', () => {
    const result = generateBorderVectors('gilded-arch', dummyTrimBox);
    // 1 rect (4 lines)
    expect(result.lines).toHaveLength(4);
    // 1 arch -> 1 shape
    expect(result.shapes).toHaveLength(1);
    expect(result.shapes[0]?.type).toBe('arch');
  });

  it('all presets have corresponding generation logic (or generic rect)', () => {
    for (const preset of PAGE_BORDER_PRESETS) {
      if (preset.id !== 'none') {
        const result = generateBorderVectors(preset.id, dummyTrimBox);
        expect(result.lines.length).toBeGreaterThan(0);
      }
    }
  });
});
