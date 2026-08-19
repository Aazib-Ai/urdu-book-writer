import { FontId } from '../../../domain/ids';
import { FontMetadata, BUNDLED_FONTS } from '../../../domain/fonts';
import { IFontRegistryRepository } from './font-interfaces';

export class FontRegistryService {
  constructor(private registryRepository: IFontRegistryRepository) {}

  /**
   * Bootstraps the font registry with bundled fonts if they are not already registered.
   */
  async initializeBundledFonts(): Promise<void> {
    for (const font of BUNDLED_FONTS) {
      const existing = await this.registryRepository.getFontById(font.id);
      if (!existing) {
        await this.registryRepository.saveFont(font);
      }
    }
  }

  /**
   * Lists all available fonts (bundled + imported).
   */
  async listAllFonts(): Promise<FontMetadata[]> {
    return this.registryRepository.getAllFonts();
  }

  /**
   * Filters fonts by script support.
   */
  async getFontsByScript(script: FontMetadata['scriptSupport']): Promise<FontMetadata[]> {
    const allFonts = await this.listAllFonts();
    return allFonts.filter((f) => f.scriptSupport === script);
  }

  /**
   * Finds a font by its immutable ID.
   */
  async getFontById(id: FontId): Promise<FontMetadata | null> {
    return this.registryRepository.getFontById(id);
  }
}
