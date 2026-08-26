import { MissingFontDetector } from '../services/missing-font-detector';
import { IFontRegistryRepository } from '../services/font-interfaces';
import { StyleSheet, ParagraphStyle } from '../../../domain/styles';
import { FontId } from '../../../domain/ids';
import { FontMetadata } from '../../../domain/fonts';

const mockRegistry: jest.Mocked<IFontRegistryRepository> = {
  getAllFonts: jest.fn(),
  getFontById: jest.fn(),
  getFontByChecksum: jest.fn(),
  saveFont: jest.fn(),
  deleteFont: jest.fn(),
};

describe('MissingFontDetector', () => {
  let detector: MissingFontDetector;

  beforeEach(() => {
    jest.clearAllMocks();
    detector = new MissingFontDetector(mockRegistry);
  });

  it('detects missing fonts from stylesheet', async () => {
    const stylesheet: StyleSheet = {
      id: 'style-1',
      styles: {
        p1: {
          id: 'p1',
          name: 'P1',
          type: 'paragraph',
          paragraphProperties: { fontFamily: 'font-1' },
        },
        p2: {
          id: 'p2',
          name: 'P2',
          type: 'paragraph',
          paragraphProperties: { fontFamily: 'font-2' },
        },
      },
    };

    mockRegistry.getFontById.mockImplementation(async (id: FontId) => {
      if (id === 'font-1') {
        return { id: 'font-1' } as FontMetadata;
      }
      return null; // font-2 is missing
    });

    const missing = await detector.detectMissingFonts(stylesheet);
    expect(missing).toEqual(['font-2']);
  });
});
