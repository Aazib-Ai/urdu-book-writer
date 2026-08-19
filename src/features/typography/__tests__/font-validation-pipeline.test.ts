import { FontValidationPipeline } from '../services/font-validation-pipeline';
import {
  IFontStorage,
  IChecksumCalculator,
  IFontParser,
  IFontRegistryRepository,
} from '../services/font-interfaces';
import { FontId } from '../../../domain/ids';
import { FontMetadata } from '../../../domain/fonts';

// Mocks
const mockStorage: jest.Mocked<IFontStorage> = {
  stageFontFile: jest.fn(),
  installFontFile: jest.fn(),
  readHeader: jest.fn(),
  getFileSize: jest.fn(),
  removeFontFile: jest.fn(),
};

const mockCalculator: jest.Mocked<IChecksumCalculator> = {
  calculateSha256: jest.fn(),
};

const mockParser: jest.Mocked<IFontParser> = {
  parseFont: jest.fn(),
};

const mockRegistry: jest.Mocked<IFontRegistryRepository> = {
  getAllFonts: jest.fn(),
  getFontById: jest.fn(),
  getFontByChecksum: jest.fn(),
  saveFont: jest.fn(),
  deleteFont: jest.fn(),
};

describe('FontValidationPipeline', () => {
  let pipeline: FontValidationPipeline;

  beforeEach(() => {
    jest.clearAllMocks();
    pipeline = new FontValidationPipeline(mockStorage, mockCalculator, mockParser, mockRegistry);
  });

  it('rejects invalid file extensions', async () => {
    const result = await pipeline.validate('/path/to/font.pdf', 'font.pdf');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.type).toBe('corrupt');
    }
  });

  it('rejects files over 50MB', async () => {
    mockStorage.getFileSize.mockResolvedValue(55 * 1024 * 1024);
    const result = await pipeline.validate('/path/to/font.ttf', 'font.ttf');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.type).toBe('tooLarge');
    }
  });

  it('rejects invalid magic bytes', async () => {
    mockStorage.getFileSize.mockResolvedValue(1 * 1024 * 1024);
    // Random bytes instead of font header
    mockStorage.readHeader.mockResolvedValue(new Uint8Array([0x12, 0x34, 0x56, 0x78]));

    const result = await pipeline.validate('/path/to/font.ttf', 'font.ttf');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.type).toBe('corrupt');
      expect(result.error.message).toContain('header signature');
    }
  });

  it('rejects duplicate checksums', async () => {
    mockStorage.getFileSize.mockResolvedValue(1 * 1024 * 1024);
    // Valid OTF header
    mockStorage.readHeader.mockResolvedValue(new Uint8Array([0x4f, 0x54, 0x54, 0x4f]));
    mockCalculator.calculateSha256.mockResolvedValue('existing-hash');

    mockRegistry.getFontByChecksum.mockResolvedValue({
      id: 'existing-id' as FontId,
    } as FontMetadata);

    const result = await pipeline.validate('/path/to/font.ttf', 'font.ttf');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.type).toBe('duplicateChecksum');
    }
  });

  it('rejects restricted embedding permissions', async () => {
    mockStorage.getFileSize.mockResolvedValue(1 * 1024 * 1024);
    mockStorage.readHeader.mockResolvedValue(new Uint8Array([0x00, 0x01, 0x00, 0x00])); // TTF
    mockCalculator.calculateSha256.mockResolvedValue('new-hash');
    mockRegistry.getFontByChecksum.mockResolvedValue(null);

    mockParser.parseFont.mockResolvedValue({
      family: 'Test',
      name: 'Test',
      style: 'regular',
      glyphCount: 100,
      embeddingRestricted: true,
      hasUrduGlyphs: true,
      hasArabicGlyphs: true,
      hasQuranicMarks: false,
    });

    const result = await pipeline.validate('/path/to/font.ttf', 'font.ttf');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.type).toBe('embeddingRestricted');
    }
  });

  it('rejects missing Urdu and Arabic glyphs', async () => {
    mockStorage.getFileSize.mockResolvedValue(1 * 1024 * 1024);
    mockStorage.readHeader.mockResolvedValue(new Uint8Array([0x00, 0x01, 0x00, 0x00])); // TTF
    mockCalculator.calculateSha256.mockResolvedValue('new-hash');
    mockRegistry.getFontByChecksum.mockResolvedValue(null);

    mockParser.parseFont.mockResolvedValue({
      family: 'Test',
      name: 'Test',
      style: 'regular',
      glyphCount: 100,
      embeddingRestricted: false,
      hasUrduGlyphs: false,
      hasArabicGlyphs: false,
      hasQuranicMarks: false,
    });

    const result = await pipeline.validate('/path/to/font.ttf', 'font.ttf');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.type).toBe('missingUrduGlyphs');
    }
  });

  it('returns valid for a good font', async () => {
    mockStorage.getFileSize.mockResolvedValue(1 * 1024 * 1024);
    mockStorage.readHeader.mockResolvedValue(new Uint8Array([0x00, 0x01, 0x00, 0x00])); // TTF
    mockCalculator.calculateSha256.mockResolvedValue('new-hash');
    mockRegistry.getFontByChecksum.mockResolvedValue(null);

    mockParser.parseFont.mockResolvedValue({
      family: 'Test',
      name: 'Test',
      style: 'regular',
      glyphCount: 100,
      embeddingRestricted: false,
      hasUrduGlyphs: true,
      hasArabicGlyphs: true,
      hasQuranicMarks: false,
    });

    const result = await pipeline.validate('/path/to/font.ttf', 'font.ttf');
    expect(result.valid).toBe(true);
  });
});
