import { FontId, generateId } from '../../../domain/ids';
import { FontMetadata, FontValidationResult } from '../../../domain/fonts';
import {
  IFontStorage,
  IChecksumCalculator,
  IFontParser,
  IFontRegistryRepository,
} from './font-interfaces';
import { FontValidationPipeline } from './font-validation-pipeline';

export class FontImportService {
  constructor(
    private storage: IFontStorage,
    private checksumCalculator: IChecksumCalculator,
    private parser: IFontParser,
    private registry: IFontRegistryRepository,
    private validationPipeline: FontValidationPipeline,
  ) {}

  /**
   * Atomically imports a font.
   * 1. Copies to staging
   * 2. Validates
   * 3. Parses metadata
   * 4. Moves to final location
   * 5. Registers in DB
   */
  async importFont(
    sourceUri: string,
    originalFileName: string,
  ): Promise<
    { success: true; font: FontMetadata } | { success: false; error: FontValidationResult }
  > {
    let stagedPath: string | null = null;
    try {
      // 1. Copy to staging
      stagedPath = await this.storage.stageFontFile(sourceUri);

      // 2. Validate
      const validationResult = await this.validationPipeline.validate(stagedPath, originalFileName);
      if (!validationResult.valid) {
        return { success: false, error: validationResult };
      }

      // 3. Extract final metadata for registration
      const parsedData = await this.parser.parseFont(stagedPath);
      const checksum = await this.checksumCalculator.calculateSha256(stagedPath);
      const fileSize = await this.storage.getFileSize(stagedPath);

      const fontId = generateId<FontId>();

      // 4. Move to final location (indexed by checksum to prevent duplicates)
      await this.storage.installFontFile(stagedPath, checksum);
      stagedPath = null; // Successfully installed, no need to clean up staging

      // Determine script support heuristically or require user input (assuming default 'naskh' if not nastaliq)
      let scriptSupport: 'nastaliq' | 'naskh' | 'display' = 'naskh';
      if (
        parsedData.family.toLowerCase().includes('nastaliq') ||
        parsedData.family.toLowerCase().includes('nastaleeq')
      ) {
        scriptSupport = 'nastaliq';
      }

      const metadata: FontMetadata = {
        id: fontId,
        name: parsedData.name,
        family: parsedData.family,
        style: parsedData.style,
        scriptSupport,
        license: 'unknown', // Custom fonts assume unknown initially
        embeddingPermission: 'installable', // Validation ensures it's not restricted
        checksum,
        fileSize,
        glyphCount: parsedData.glyphCount,
        urduCoverage: parsedData.hasUrduGlyphs,
        arabicCoverage: parsedData.hasArabicGlyphs,
        quranicMarksCoverage: parsedData.hasQuranicMarks,
        source: 'imported',
      };

      // 5. Register in DB
      await this.registry.saveFont(metadata);

      return { success: true, font: metadata };
    } catch {
      return {
        success: false,
        error: {
          valid: false,
          error: { type: 'corrupt', message: 'Import failed due to an unexpected error.' },
        },
      };
    } finally {
      // Cleanup staging if it was not moved to final location
      if (stagedPath) {
        try {
          await this.storage.removeFontFile(stagedPath);
        } catch {
          // Ignore cleanup errors
        }
      }
    }
  }
}
