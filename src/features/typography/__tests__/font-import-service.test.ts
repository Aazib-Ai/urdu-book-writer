import { FontImportService } from '../services/font-import-service';
import { FontValidationPipeline } from '../services/font-validation-pipeline';
import {
  IFontStorage,
  IChecksumCalculator,
  IFontParser,
  IFontRegistryRepository,
} from '../services/font-interfaces';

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

const mockPipeline = {
  validate: jest.fn(),
} as unknown as jest.Mocked<FontValidationPipeline>;

describe('FontImportService', () => {
  let service: FontImportService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new FontImportService(
      mockStorage,
      mockCalculator,
      mockParser,
      mockRegistry,
      mockPipeline,
    );
  });

  it('successfully imports a valid font', async () => {
    mockStorage.stageFontFile.mockResolvedValue('/staged/font.ttf');
    mockPipeline.validate.mockResolvedValue({ valid: true });
    mockParser.parseFont.mockResolvedValue({
      family: 'My Nastaliq',
      name: 'My Nastaliq Regular',
      style: 'regular',
      glyphCount: 500,
      embeddingRestricted: false,
      hasUrduGlyphs: true,
      hasArabicGlyphs: true,
      hasQuranicMarks: false,
    });
    mockCalculator.calculateSha256.mockResolvedValue('hash-123');
    mockStorage.getFileSize.mockResolvedValue(1024);

    const result = await service.importFont('content://uri', 'font.ttf');

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.font.name).toBe('My Nastaliq Regular');
      expect(result.font.scriptSupport).toBe('nastaliq'); // Due to keyword in family
      expect(mockRegistry.saveFont).toHaveBeenCalledWith(result.font);
      expect(mockStorage.installFontFile).toHaveBeenCalledWith('/staged/font.ttf', 'hash-123');
    }
  });

  it('cleans up staging on validation failure', async () => {
    mockStorage.stageFontFile.mockResolvedValue('/staged/font.ttf');
    mockPipeline.validate.mockResolvedValue({
      valid: false,
      error: { type: 'corrupt', message: 'Bad font' },
    });

    const result = await service.importFont('content://uri', 'font.ttf');

    expect(result.success).toBe(false);
    expect(mockStorage.removeFontFile).toHaveBeenCalledWith('/staged/font.ttf');
    expect(mockStorage.installFontFile).not.toHaveBeenCalled();
    expect(mockRegistry.saveFont).not.toHaveBeenCalled();
  });
});
