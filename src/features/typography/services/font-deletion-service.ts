import { FontId, ProjectId } from '../../../domain/ids';
import { IFontRegistryRepository, IFontStorage } from './font-interfaces';

export interface IProjectFontUsageRepository {
  getProjectsUsingFont(fontId: FontId): Promise<ProjectId[]>;
}

export class FontDeletionService {
  constructor(
    private registry: IFontRegistryRepository,
    private storage: IFontStorage,
    private projectUsageRepo: IProjectFontUsageRepository,
  ) {}

  /**
   * Checks if a font is safe to delete and performs deletion if unused.
   * Throws an error if the font is in use.
   */
  async deleteFont(
    fontId: FontId,
  ): Promise<{ success: boolean; referencingProjects?: ProjectId[] }> {
    const font = await this.registry.getFontById(fontId);
    if (!font) {
      return { success: true }; // Already deleted or doesn't exist
    }

    if (font.source === 'bundled') {
      throw new Error('Cannot delete bundled fonts.');
    }

    const referencingProjects = await this.projectUsageRepo.getProjectsUsingFont(fontId);

    if (referencingProjects.length > 0) {
      return { success: false, referencingProjects };
    }

    await this.storage.removeFontFile(font.checksum);
    await this.registry.deleteFont(fontId);

    return { success: true };
  }
}
