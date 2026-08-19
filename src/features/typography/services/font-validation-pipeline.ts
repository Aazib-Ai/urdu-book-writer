import { FontValidationResult } from '../../../domain/fonts';
import {
  IFontStorage,
  IChecksumCalculator,
  IFontParser,
  IFontRegistryRepository,
} from './font-interfaces';

const MAX_FONT_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export class FontValidationPipeline {
  constructor(
    private storage: IFontStorage,
    private checksumCalculator: IChecksumCalculator,
    private parser: IFontParser,
    private registry: IFontRegistryRepository,
  ) {}

  /**
   * Runs the complete font validation pipeline on a staged file.
   * 1. Check file extension (.ttf, .otf)
   * 2. Check file size (reject > 50MB)
   * 3. Parse font file header (check magic bytes for TTF/OTF)
   * 4. Calculate SHA-256 checksum
   * 5. Check for duplicate
   * 6. Check basic Urdu/Arabic glyph coverage
   * 7. Check embedding permission flags
   */
  async validate(stagedFilePath: string, originalFileName: string): Promise<FontValidationResult> {
    // 1. Check file extension
    const lowerName = originalFileName.toLowerCase();
    if (!lowerName.endsWith('.ttf') && !lowerName.endsWith('.otf')) {
      return {
        valid: false,
        error: {
          type: 'corrupt',
          message: 'Invalid file extension. Only TTF and OTF are supported.',
        },
      };
    }

    // 2. Check file size
    const fileSize = await this.storage.getFileSize(stagedFilePath);
    if (fileSize > MAX_FONT_SIZE_BYTES) {
      return {
        valid: false,
        error: {
          type: 'tooLarge',
          message: 'Font file is too large (max 50MB).',
          size: fileSize,
          limit: MAX_FONT_SIZE_BYTES,
        },
      };
    }

    // 3. Check magic bytes
    const header = await this.storage.readHeader(stagedFilePath, 4);
    if (!this.isValidFontHeader(header)) {
      return {
        valid: false,
        error: { type: 'corrupt', message: 'Invalid font file header signature.' },
      };
    }

    // 4. Calculate checksum
    const checksum = await this.checksumCalculator.calculateSha256(stagedFilePath);

    // 5. Check for duplicate
    const existingFont = await this.registry.getFontByChecksum(checksum);
    if (existingFont) {
      return {
        valid: false,
        error: {
          type: 'duplicateChecksum',
          message: 'This font is already registered.',
          existingFontId: existingFont.id,
        },
      };
    }

    try {
      // 6 & 7. Parse font for glyph coverage and embedding flags
      const parsedData = await this.parser.parseFont(stagedFilePath);

      if (parsedData.embeddingRestricted) {
        return {
          valid: false,
          error: { type: 'embeddingRestricted', message: 'Font license restricts embedding.' },
        };
      }

      if (!parsedData.hasUrduGlyphs && !parsedData.hasArabicGlyphs) {
        return {
          valid: false,
          error: {
            type: 'missingUrduGlyphs',
            message: 'Font is missing essential Urdu/Arabic glyphs.',
            missingCodePoints: [],
          },
        };
      }

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: {
          type: 'corrupt',
          message:
            'Failed to parse font metadata: ' +
            (error instanceof Error ? error.message : String(error)),
        },
      };
    }
  }

  private isValidFontHeader(header: Uint8Array): boolean {
    if (header.length < 4) return false;

    // OTF (OTTO)
    if (header[0] === 0x4f && header[1] === 0x54 && header[2] === 0x54 && header[3] === 0x4f)
      return true;

    // TTF (0x00010000)
    if (header[0] === 0x00 && header[1] === 0x01 && header[2] === 0x00 && header[3] === 0x00)
      return true;

    // Apple TrueType (true)
    if (header[0] === 0x74 && header[1] === 0x72 && header[2] === 0x75 && header[3] === 0x65)
      return true;

    return false;
  }
}
