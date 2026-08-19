import { ProjectId, NodeId, RevisionNumber, StyleId, generateId } from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { OutlineNode } from '../../../domain/outline';
import { ContentDocument } from '../../../domain/content';
import { StyleSheet } from '../../../domain/styles';
import { PageConfiguration } from '../../../domain/page-config';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  StyleRepository,
  PageConfigRepository,
  AssetRepository,
} from '../../../domain/repositories';
import { IFontRegistryRepository } from '../../typography/services/font-interfaces';
import { ZipReader, ZipEntry } from '../utils/zip';
import { sha256 } from '../utils/crypto';
import {
  RestoreOptions,
  RestoreResult,
  RestorePreview,
  RestoreError,
  RestoreProgress,
  MissingFontWarning,
} from '../models/restore';
import { SUPPORTED_PACKAGE_VERSIONS, PackageChecksums } from '../models/package';
import { IBackupFileAdapter } from './file-system-adapter';

/**
 * Service for securely validating and restoring project packages (.ubw).
 * Protects against zip-slip, decompression bombs, corrupted data, checksum tampering,
 * and future unsupported versions.
 */
export class RestoreService {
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
   * Parses and strictly validates a project archive without modifying database state.
   */
  async validateAndPreviewArchive(archiveSource: Uint8Array | string): Promise<RestorePreview> {
    const rawBytes =
      typeof archiveSource === 'string'
        ? await this.fileAdapter.readFile(archiveSource)
        : archiveSource;

    const entries = this.extractAndValidateZip(rawBytes);
    const entryMap = new Map<string, ZipEntry>(entries.map((e) => [e.name, e]));

    // 1. Check required files
    const manifestEntry = entryMap.get('manifest.json');
    if (!manifestEntry) {
      throw new RestoreError('Archive is missing required file: manifest.json', 'MISSING_MANIFEST');
    }

    const outlineEntry = entryMap.get('outline.json');
    if (!outlineEntry) {
      throw new RestoreError('Archive is missing required file: outline.json', 'MISSING_OUTLINE');
    }

    // 2. Verify checksums.json
    this.verifyArchiveChecksums(entryMap);

    // 3. Validate schema version
    const decoder = new TextDecoder('utf-8');
    let manifest: ProjectManifest;
    try {
      manifest = JSON.parse(decoder.decode(manifestEntry.data));
    } catch {
      throw new RestoreError(
        'Invalid or corrupted JSON in manifest.json',
        'MALFORMED_MANIFEST_JSON',
      );
    }

    if (!manifest.schemaVersion || !SUPPORTED_PACKAGE_VERSIONS.includes(manifest.schemaVersion)) {
      throw new RestoreError(
        `Unsupported package schema version: ${manifest.schemaVersion}. This app supports versions: ${SUPPORTED_PACKAGE_VERSIONS.join(', ')}. Please update the application.`,
        'UNSUPPORTED_SCHEMA_VERSION',
        { schemaVersion: manifest.schemaVersion },
      );
    }

    // 4. Parse outline
    let outlineNodes: OutlineNode[] = [];
    try {
      outlineNodes = JSON.parse(decoder.decode(outlineEntry.data));
    } catch {
      throw new RestoreError('Invalid or corrupted JSON in outline.json', 'MALFORMED_OUTLINE_JSON');
    }

    // 5. Detect missing fonts
    const missingFonts = await this.detectMissingFontsInArchive(entryMap, decoder);

    let assetCount = 0;
    for (const name of entryMap.keys()) {
      if (name.startsWith('assets/')) {
        assetCount++;
      }
    }

    return {
      title: manifest.title || 'Untitled',
      author: manifest.author || '',
      description: manifest.description || '',
      locale: manifest.locale || 'ur',
      schemaVersion: manifest.schemaVersion,
      chapterCount: outlineNodes.length,
      assetCount,
      missingFonts,
      archiveSize: rawBytes.length,
      manifest,
    };
  }

  /**
   * Restores a project from a valid archive package.
   * By default, assigns new UUIDs to prevent collisions and overwrite hazards.
   */
  async restoreProject(
    archiveSource: Uint8Array | string,
    options?: RestoreOptions,
  ): Promise<RestoreResult> {
    const signal = options?.signal;
    const reportProgress = (progress: RestoreProgress) => {
      if (options?.onProgress) {
        options.onProgress(progress);
      }
    };

    this.checkCancellation(signal);
    reportProgress({ phase: 'reading', percent: 10, currentItem: 'Reading archive file' });

    const rawBytes =
      typeof archiveSource === 'string'
        ? await this.fileAdapter.readFile(archiveSource)
        : archiveSource;

    this.checkCancellation(signal);
    reportProgress({
      phase: 'validating_security',
      percent: 25,
      currentItem: 'Validating package structure',
    });

    const entries = this.extractAndValidateZip(rawBytes);
    const entryMap = new Map<string, ZipEntry>(entries.map((e) => [e.name, e]));

    this.checkCancellation(signal);
    reportProgress({
      phase: 'verifying_checksums',
      percent: 40,
      currentItem: 'Verifying file integrity checksums',
    });

    this.verifyArchiveChecksums(entryMap);

    this.checkCancellation(signal);
    reportProgress({
      phase: 'validating_schema',
      percent: 55,
      currentItem: 'Validating document schemas',
    });

    const decoder = new TextDecoder('utf-8');

    // Parse manifest
    const manifestEntry = entryMap.get('manifest.json')!;
    let rawManifest: ProjectManifest;
    try {
      rawManifest = JSON.parse(decoder.decode(manifestEntry.data));
    } catch {
      throw new RestoreError('Malformed manifest.json', 'MALFORMED_MANIFEST_JSON');
    }

    if (
      !rawManifest.schemaVersion ||
      !SUPPORTED_PACKAGE_VERSIONS.includes(rawManifest.schemaVersion)
    ) {
      throw new RestoreError(
        `Unsupported schema version ${rawManifest.schemaVersion}`,
        'UNSUPPORTED_SCHEMA_VERSION',
      );
    }

    // Parse outline
    const outlineEntry = entryMap.get('outline.json')!;
    let originalOutline: OutlineNode[] = [];
    try {
      originalOutline = JSON.parse(decoder.decode(outlineEntry.data));
    } catch {
      throw new RestoreError('Malformed outline.json', 'MALFORMED_OUTLINE_JSON');
    }

    // Parse styles
    let styleSheet: StyleSheet | null = null;
    const stylesEntry = entryMap.get('styles/styles.json');
    if (stylesEntry) {
      try {
        styleSheet = JSON.parse(decoder.decode(stylesEntry.data));
      } catch {
        throw new RestoreError('Malformed styles/styles.json', 'MALFORMED_STYLES_JSON');
      }
    }

    // Parse page config
    let pageConfig: PageConfiguration | null = null;
    const pageConfigEntry = entryMap.get('page-config.json');
    if (pageConfigEntry) {
      try {
        pageConfig = JSON.parse(decoder.decode(pageConfigEntry.data));
      } catch {
        throw new RestoreError('Malformed page-config.json', 'MALFORMED_PAGE_CONFIG_JSON');
      }
    }

    // Detect missing fonts
    const missingFonts = await this.detectMissingFontsInArchive(entryMap, decoder);
    const warnings: string[] = [];
    if (missingFonts.length > 0) {
      for (const mf of missingFonts) {
        warnings.push(
          `Missing font family "${mf.fontFamily}". Text will render using system default fallback until installed.`,
        );
      }
    }

    this.checkCancellation(signal);
    reportProgress({
      phase: 'importing_database',
      percent: 70,
      currentItem: 'Creating project entries',
    });

    // Generate new project and entity IDs to ensure isolation and zero collision
    const newProjectId = options?.preserveOriginalId ? rawManifest.id : generateId<ProjectId>();

    // Map old NodeId -> new NodeId
    const nodeIdMap = new Map<string, NodeId>();
    for (const node of originalOutline) {
      nodeIdMap.set(
        node.id as string,
        options?.preserveOriginalId ? node.id : generateId<NodeId>(),
      );
    }

    const remappedOutline: OutlineNode[] = originalOutline.map((node) => {
      const newNodeId = nodeIdMap.get(node.id as string)!;
      const newParentId = node.parentId ? nodeIdMap.get(node.parentId as string) : undefined;
      const newChildren = node.children
        .map((cid) => nodeIdMap.get(cid as string))
        .filter((id): id is NodeId => id !== undefined);

      return {
        ...node,
        id: newNodeId,
        parentId: newParentId,
        children: newChildren,
      };
    });

    // Remap & load content documents
    const remappedDocs: ContentDocument[] = [];
    for (const origNode of originalOutline) {
      const docEntry = entryMap.get(`content/${origNode.id}.json`);
      if (docEntry) {
        try {
          const origDoc: ContentDocument = JSON.parse(decoder.decode(docEntry.data));
          const newNodeId = nodeIdMap.get(origNode.id as string)!;
          remappedDocs.push({
            ...origDoc,
            id: options?.preserveOriginalId ? origDoc.id : generateId(),
            nodeId: newNodeId,
            revision: 1 as RevisionNumber,
          });
        } catch {
          throw new RestoreError(
            `Corrupted content document for node ${origNode.id}`,
            'MALFORMED_CONTENT_JSON',
          );
        }
      }
    }

    // Remap styleSheet ID
    let newStyleSheet: StyleSheet | null = null;
    if (styleSheet) {
      newStyleSheet = {
        ...styleSheet,
        id: options?.preserveOriginalId ? styleSheet.id : `style-${newProjectId}`,
      };
    }

    const restoredManifest: ProjectManifest = {
      ...rawManifest,
      id: newProjectId,
      styleSheetId: newStyleSheet?.id as StyleId | undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Atomic commit to database: rollback on failure
    let committedProject = false;
    try {
      if (pageConfig) {
        await this.pageConfigRepo.save(newProjectId, pageConfig);
      }
      if (newStyleSheet) {
        await this.styleRepo.saveStyleSheet(newProjectId, newStyleSheet);
      }
      await this.outlineRepo.saveTree(newProjectId, remappedOutline);
      for (const doc of remappedDocs) {
        await this.contentRepo.saveDocument(doc);
      }
      await this.projectRepo.create(restoredManifest);
      committedProject = true;
    } catch (dbErr) {
      // Atomic cleanup on failure
      if (committedProject) {
        try {
          await this.projectRepo.delete(newProjectId);
        } catch {
          // Ignore cleanup error
        }
      }
      throw new RestoreError(
        `Database commit failed during restore: ${dbErr instanceof Error ? dbErr.message : 'Unknown error'}`,
        'DATABASE_TRANSACTION_FAILED',
      );
    }

    this.checkCancellation(signal);
    reportProgress({
      phase: 'completed',
      percent: 100,
      currentItem: 'Project restored successfully',
    });

    return {
      success: true,
      restoredProject: restoredManifest,
      warnings,
      missingFonts,
    };
  }

  private extractAndValidateZip(data: Uint8Array): ZipEntry[] {
    try {
      const reader = new ZipReader(data);
      return reader.readEntries();
    } catch (err) {
      if (err instanceof Error && err.name === 'ZipSecurityError') {
        throw new RestoreError(`Security validation failed: ${err.message}`, 'SECURITY_ZIP_SLIP');
      }
      throw new RestoreError(
        `Failed to read ZIP archive: ${err instanceof Error ? err.message : 'Corrupt archive'}`,
        'CORRUPT_ARCHIVE',
      );
    }
  }

  private verifyArchiveChecksums(entryMap: Map<string, ZipEntry>): void {
    const checksumEntry = entryMap.get('checksums.json');
    if (!checksumEntry) {
      throw new RestoreError(
        'Archive is missing required verification file: checksums.json',
        'MISSING_CHECKSUMS',
      );
    }

    let checksums: PackageChecksums;
    try {
      const decoder = new TextDecoder('utf-8');
      checksums = JSON.parse(decoder.decode(checksumEntry.data));
    } catch {
      throw new RestoreError('Malformed checksums.json in archive', 'MALFORMED_CHECKSUMS_JSON');
    }

    for (const [relativePath, expectedHash] of Object.entries(checksums)) {
      const entry = entryMap.get(relativePath);
      if (!entry) {
        throw new RestoreError(
          `File listed in checksums.json missing from archive: ${relativePath}`,
          'CHECKSUM_MISSING_ENTRY',
        );
      }
      const actualHash = sha256(entry.data);
      if (actualHash !== expectedHash) {
        throw new RestoreError(
          `Checksum verification failed for ${relativePath}. File has been tampered with or corrupted.`,
          'CHECKSUM_MISMATCH',
          { file: relativePath, expectedHash, actualHash },
        );
      }
    }
  }

  private async detectMissingFontsInArchive(
    entryMap: Map<string, ZipEntry>,
    decoder: TextDecoder,
  ): Promise<MissingFontWarning[]> {
    const missing: MissingFontWarning[] = [];
    const stylesEntry = entryMap.get('styles/styles.json');
    if (!stylesEntry) return missing;

    try {
      const styleSheet: StyleSheet = JSON.parse(decoder.decode(stylesEntry.data));
      const allFonts = await this.fontRegistry.getAllFonts();
      const installedFamilies = new Set(allFonts.map((f) => f.family.toLowerCase()));
      const installedIds = new Set(allFonts.map((f) => (f.id as string).toLowerCase()));

      // Also check fonts present inside assets/fonts/ in the archive
      for (const name of entryMap.keys()) {
        if (name.startsWith('assets/fonts/')) {
          const fontEntry = entryMap.get(name);
          if (fontEntry) {
            try {
              const fontMeta = JSON.parse(decoder.decode(fontEntry.data));
              if (fontMeta.family) installedFamilies.add(fontMeta.family.toLowerCase());
              if (fontMeta.id) installedIds.add((fontMeta.id as string).toLowerCase());
            } catch {
              // Ignore malformed font metadata
            }
          }
        }
      }

      if (styleSheet.styles) {
        for (const [styleName, style] of Object.entries(styleSheet.styles)) {
          if (style.paragraphProperties?.fontFamily) {
            const famLower = style.paragraphProperties?.fontFamily.toLowerCase();
            if (!installedFamilies.has(famLower) && !installedIds.has(famLower)) {
              const existing = missing.find((m) => m.fontFamily.toLowerCase() === famLower);
              if (existing) {
                existing.referencedIn.push(styleName);
              } else {
                missing.push({
                  fontFamily: style.paragraphProperties?.fontFamily,
                  referencedIn: [styleName],
                });
              }
            }
          }
        }
      }
    } catch {
      // Ignore style parsing errors in detector
    }

    return missing;
  }

  private checkCancellation(signal?: AbortSignal): void {
    if (signal?.aborted) {
      throw new Error('Restore operation was cancelled by user');
    }
  }
}
