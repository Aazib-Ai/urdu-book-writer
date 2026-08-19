import { FontId } from '../../../domain/ids';
import { FontMetadata } from '../../../domain/fonts';

export interface IFontStorage {
  /**
   * Copy a file from user's selection into a secure staging area
   */
  stageFontFile(sourceUri: string): Promise<string>;

  /**
   * Move a font file from staging to permanent storage, returning its final path
   */
  installFontFile(stagedPath: string, checksum: string): Promise<string>;

  /**
   * Read the first N bytes of a font file for header validation
   */
  readHeader(filePath: string, bytes: number): Promise<Uint8Array>;

  /**
   * Get size of a file in bytes
   */
  getFileSize(filePath: string): Promise<number>;

  /**
   * Remove a font file from storage
   */
  removeFontFile(checksum: string): Promise<void>;
}

export interface IChecksumCalculator {
  /**
   * Calculate SHA-256 checksum of a file
   */
  calculateSha256(filePath: string): Promise<string>;
}

export interface IParsedFontData {
  family: string;
  name: string;
  style: 'regular' | 'bold' | 'italic';
  glyphCount: number;
  embeddingRestricted: boolean;
  hasUrduGlyphs: boolean;
  hasArabicGlyphs: boolean;
  hasQuranicMarks: boolean;
}

export interface IFontParser {
  /**
   * Parse font file to extract metadata, embedding permissions, and check glyph coverage.
   * Needs to parse OS/2 table for embedding flags (fsType).
   * Needs to check CMAP for specific Urdu/Arabic codepoints.
   */
  parseFont(filePath: string): Promise<IParsedFontData>;
}

export interface IFontRegistryRepository {
  getAllFonts(): Promise<FontMetadata[]>;
  getFontById(id: FontId): Promise<FontMetadata | null>;
  getFontByChecksum(checksum: string): Promise<FontMetadata | null>;
  saveFont(metadata: FontMetadata): Promise<void>;
  deleteFont(id: FontId): Promise<void>;
}
