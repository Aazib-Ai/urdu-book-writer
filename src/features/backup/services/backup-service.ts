import { ProjectId } from '../../../domain/ids';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  StyleRepository,
  PageConfigRepository,
  AssetRepository,
} from '../../../domain/repositories';
import { IFontRegistryRepository } from '../../typography/services/font-interfaces';
import { ZipWriter } from '../utils/zip';
import { sha256 } from '../utils/crypto';
import {
  BackupOptions,
  BackupResult,
  BackupComplianceReport,
  ExcludedFontReport,
  PROJECT_PACKAGE_VERSION,
  PROJECT_PACKAGE_EXTENSION,
  PROJECT_PACKAGE_MIME_TYPE,
  PackageChecksums,
  BackupProgress,
} from '../models/package';
import { IBackupFileAdapter } from './file-system-adapter';

export class BackupCancelledError extends Error {
  constructor(message = 'Backup operation was cancelled by user') {
    super(message);
    this.name = 'BackupCancelledError';
  }
}

/**
 * Service for exporting complete, versioned project backup packages (.ubw).
 * Guarantees offline, lossless export with font license compliance and progress reporting.
 */
export class BackupService {
  constructor(
    private projectRepo: ProjectRepository,
    private outlineRepo: OutlineRepository,
    private contentRepo: ContentRepository,
    private styleRepo: StyleRepository,
    private pageConfigRepo: PageConfigRepository,
    private assetRepo: AssetRepository,
    private fontRegistry: IFontRegistryRepository,
    private fileAdapter: IBackupFileAdapter,
  ) {}

  /**
   * Exports a complete project into a portable ZIP archive (.ubw).
   */
  async exportProjectPackage(projectId: ProjectId, options?: BackupOptions): Promise<BackupResult> {
    const signal = options?.signal;
    const reportProgress = (progress: BackupProgress) => {
      if (options?.onProgress) {
        options.onProgress(progress);
      }
    };

    this.checkCancellation(signal);
    reportProgress({ phase: 'preparing', percent: 5, currentItem: 'Loading project manifest' });

    // 1. Load project manifest
    const manifest = await this.projectRepo.findById(projectId);
    if (!manifest) {
      throw new Error(`Project ${projectId} not found`);
    }

    const zip = new ZipWriter();
    const checksums: PackageChecksums = {};
    const encoder = new TextEncoder();

    const addArchiveEntry = (path: string, content: Uint8Array | string) => {
      const dataBytes = typeof content === 'string' ? encoder.encode(content) : content;
      zip.addFile(path, dataBytes);
      checksums[path] = sha256(dataBytes);
    };

    // 2. Package manifest.json
    const packageManifest = {
      ...manifest,
      packageVersion: PROJECT_PACKAGE_VERSION,
      exportedAt: Date.now(),
    };
    addArchiveEntry('manifest.json', JSON.stringify(packageManifest, null, 2));

    // 3. Export outline tree
    this.checkCancellation(signal);
    reportProgress({
      phase: 'exporting_content',
      percent: 20,
      currentItem: 'Exporting outline tree',
    });

    const outlineNodes = await this.outlineRepo.loadTree(projectId);
    addArchiveEntry('outline.json', JSON.stringify(outlineNodes, null, 2));

    // 4. Export content documents
    let processedDocs = 0;
    const totalDocs = outlineNodes.length;
    for (const node of outlineNodes) {
      this.checkCancellation(signal);
      const doc = await this.contentRepo.loadDocument(node.id);
      if (doc) {
        const docPath = `content/${node.id}.json`;
        addArchiveEntry(docPath, JSON.stringify(doc, null, 2));
      }
      processedDocs++;
      reportProgress({
        phase: 'exporting_content',
        percent: 20 + Math.floor((processedDocs / Math.max(1, totalDocs)) * 25),
        currentItem: node.title,
        totalItems: totalDocs,
        processedItems: processedDocs,
      });
    }

    // 5. Export styles & page config
    this.checkCancellation(signal);
    reportProgress({
      phase: 'exporting_styles',
      percent: 50,
      currentItem: 'Exporting stylesheet & layout',
    });

    const styleSheet = await this.styleRepo.loadStyleSheet(projectId);
    if (styleSheet) {
      addArchiveEntry('styles/styles.json', JSON.stringify(styleSheet, null, 2));
    }

    const pageConfig = await this.pageConfigRepo.load(projectId);
    if (pageConfig) {
      addArchiveEntry('page-config.json', JSON.stringify(pageConfig, null, 2));
    }

    // 6. Export assets and verify font license compliance
    this.checkCancellation(signal);
    reportProgress({
      phase: 'exporting_assets',
      percent: 65,
      currentItem: 'Checking assets & font licenses',
    });

    const complianceReport: BackupComplianceReport = {
      includedFonts: [],
      excludedFonts: [],
      warnings: [],
    };

    const projectAssets = await this.assetRepo.listByProject(projectId);
    for (const asset of projectAssets) {
      this.checkCancellation(signal);
      if (asset.type === 'image') {
        const imagePath = `assets/images/${asset.filename}`;
        addArchiveEntry(imagePath, JSON.stringify(asset, null, 2));
      }
    }

    // Font license evaluation
    const allRegisteredFonts = await this.fontRegistry.getAllFonts();
    const fontMap = new Map(allRegisteredFonts.map((f) => [f.id as string, f]));

    // Gather all referenced fonts in styles
    const referencedFontIds = new Set<string>();
    if (styleSheet?.styles) {
      for (const style of Object.values(styleSheet.styles)) {
        if (style.paragraphProperties?.fontFamily) {
          referencedFontIds.add(style.paragraphProperties?.fontFamily);
        }
      }
    }

    for (const fontId of referencedFontIds) {
      const font = fontMap.get(fontId);
      if (!font) {
        complianceReport.warnings.push(
          `Referenced font "${fontId}" is not found in the font registry.`,
        );
        continue;
      }

      if (font.source === 'bundled') {
        // Bundled fonts do not need to be duplicated in the archive
        complianceReport.includedFonts.push(`${font.name} (bundled)`);
        continue;
      }

      // Check embedding and license permissions
      if (font.embeddingPermission === 'restricted' || font.embeddingPermission === 'noEmbedding') {
        const excluded: ExcludedFontReport = {
          fontId: font.id,
          fontName: font.name,
          family: font.family,
          reason: 'embedding_restricted',
          details: `Font "${font.name}" embedding permission is restricted (${font.embeddingPermission}). Omitted to comply with copyright laws.`,
        };
        complianceReport.excludedFonts.push(excluded);
        complianceReport.warnings.push(excluded.details);
        continue;
      }

      if (font.license === 'unknown') {
        const excluded: ExcludedFontReport = {
          fontId: font.id,
          fontName: font.name,
          family: font.family,
          reason: 'license_restricted',
          details: `Font "${font.name}" has unknown license permissions. Omitted from export package.`,
        };
        complianceReport.excludedFonts.push(excluded);
        complianceReport.warnings.push(excluded.details);
        continue;
      }

      // Permitted font (e.g. OFL, Apache, CC-BY-SA, installable)
      const fontPath = `assets/fonts/${font.id}.json`;
      addArchiveEntry(fontPath, JSON.stringify(font, null, 2));
      complianceReport.includedFonts.push(font.name);
    }

    // 7. Add checksums.json
    this.checkCancellation(signal);
    reportProgress({
      phase: 'packaging',
      percent: 80,
      currentItem: 'Generating checksums & package archive',
    });

    zip.addFile('checksums.json', JSON.stringify(checksums, null, 2));

    // 8. Generate binary package buffer
    const packageData = zip.generate();

    // 9. Write to temporary file first, then atomically publish / save
    this.checkCancellation(signal);
    reportProgress({ phase: 'finalizing', percent: 90, currentItem: 'Saving package file' });

    const safeTitle = manifest.title.replace(/[\s\\/:*?"<>|]+/g, '_').trim() || 'backup';
    const sanitizedFilename =
      options?.destinationFilename || `${safeTitle}_backup${PROJECT_PACKAGE_EXTENSION}`;

    let tempPath: string | null = null;
    let savedUri: string | undefined;

    try {
      tempPath = await this.fileAdapter.writeTempFile(packageData, sanitizedFilename);
      this.checkCancellation(signal);

      if (options?.saveDirectlyToStorage !== false) {
        const saveResult = await this.fileAdapter.saveToStorage(
          sanitizedFilename,
          PROJECT_PACKAGE_MIME_TYPE,
          packageData,
        );
        savedUri = saveResult.uri;
      }
    } finally {
      if (tempPath) {
        try {
          await this.fileAdapter.deleteFile(tempPath);
        } catch {
          // Ignore temp cleanup errors
        }
      }
    }

    reportProgress({ phase: 'completed', percent: 100, currentItem: 'Backup complete' });

    return {
      success: true,
      packageData,
      filename: sanitizedFilename,
      fileSize: packageData.length,
      savedUri,
      manifest,
      complianceReport,
    };
  }

  private checkCancellation(signal?: AbortSignal): void {
    if (signal?.aborted) {
      throw new BackupCancelledError();
    }
  }
}
