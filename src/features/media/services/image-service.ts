import { AssetEntry } from '../../../domain/assets';
import { AssetId, generateId } from '../../../domain/ids';
import { Points, Units } from '../../../domain/units';
import { ContentBlock } from '../../../domain/content';

export interface ImageImportResult {
  asset: AssetEntry;
  warnings: string[];
}

export class ImageService {
  /**
   * Calculates the effective DPI of an image when placed at a certain physical dimension.
   */
  public calculateEffectiveDpi(
    pixelWidth: number,
    pixelHeight: number,
    physicalWidthPt: Points,
    physicalHeightPt: Points,
  ): number {
    const widthInches = physicalWidthPt / 72;
    return widthInches > 0 ? pixelWidth / widthInches : 0;
  }

  /**
   * Validates image format and returns a list of warnings or throws if invalid.
   */
  public validateImage(
    fileSize: number,
    mimeType: string,
    pixelWidth: number,
    pixelHeight: number,
    intendedWidthPt: Points,
    intendedHeightPt: Points,
  ): string[] {
    const warnings: string[] = [];

    // File size limit 50MB
    if (fileSize > 50 * 1024 * 1024) {
      throw new Error('Image exceeds maximum allowed size of 50MB');
    }

    const supportedTypes = ['image/jpeg', 'image/png', 'image/tiff'];
    if (!supportedTypes.includes(mimeType)) {
      throw new Error(`Unsupported image format: ${mimeType}`);
    }

    const effectiveDpi = this.calculateEffectiveDpi(
      pixelWidth,
      pixelHeight,
      intendedWidthPt,
      intendedHeightPt,
    );

    if (effectiveDpi > 0 && effectiveDpi < 300) {
      warnings.push(
        `Low resolution warning: Effective DPI is ${Math.round(effectiveDpi)}, which is below the 300 DPI recommended for print.`,
      );
    }

    return warnings;
  }

  /**
   * Imports an image atomically.
   */
  public async importImage(
    sourceUri: string,
    filename: string,
    mimeType: string,
    fileSize: number,
    pixelWidth: number,
    pixelHeight: number,
  ): Promise<ImageImportResult> {
    // In a real implementation: copy sourceUri to staging -> check magic bytes -> copy to project storage
    // Mocking the result for now:
    const defaultPrintWidthPt = Units.pt(300); // 4.16 inches
    const defaultPrintHeightPt = Units.pt((300 * pixelHeight) / pixelWidth);

    const warnings = this.validateImage(
      fileSize,
      mimeType,
      pixelWidth,
      pixelHeight,
      defaultPrintWidthPt,
      defaultPrintHeightPt,
    );

    const asset: AssetEntry = {
      id: generateId<AssetId>(),
      type: 'image',
      filename,
      checksum: `mock_checksum_${Date.now()}`,
      mimeType,
      dimensions: { width: pixelWidth, height: pixelHeight },
      fileSize,
    };

    return { asset, warnings };
  }

  /**
   * Checks if an image is orphaned (not used in any content block).
   */
  public isImageOrphaned(assetId: string, allBlocks: ContentBlock[]): boolean {
    return !allBlocks.some((b) => b.type === 'Image' && b.assetId === assetId);
  }
}
