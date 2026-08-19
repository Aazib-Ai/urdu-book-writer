import { FontId } from '../../../domain/ids';
import { StyleSheet } from '../../../domain/styles';
import { IFontRegistryRepository } from './font-interfaces';

export class MissingFontDetector {
  constructor(private registry: IFontRegistryRepository) {}

  /**
   * Checks if all fonts referenced in a project's stylesheet exist in the registry.
   */
  async detectMissingFonts(styleSheet: StyleSheet): Promise<FontId[]> {
    const referencedFontIds = new Set<FontId>();

    // Assuming StyleSheet has some structure that references fonts.
    // We'll extract all FontIds. For now, we mock the extraction since we don't have the full StyleSheet implementation.
    // We will look for anything that looks like a font reference.
    this.extractFontsFromStyles(styleSheet, referencedFontIds);

    const missingFonts: FontId[] = [];

    for (const fontId of referencedFontIds) {
      const font = await this.registry.getFontById(fontId);
      if (!font) {
        missingFonts.push(fontId);
      }
    }

    return missingFonts;
  }

  private extractFontsFromStyles(styleSheet: StyleSheet, referencedFontIds: Set<FontId>) {
    if (styleSheet.styles) {
      for (const style of Object.values(styleSheet.styles)) {
        if (style.paragraphProperties?.fontFamily) {
          referencedFontIds.add(style.paragraphProperties.fontFamily as FontId);
        }
        if (style.characterProperties?.fontFamily) {
          referencedFontIds.add(style.characterProperties.fontFamily as FontId);
        }
      }
    }
  }
}
