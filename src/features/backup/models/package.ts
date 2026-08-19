import { FontId } from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';

/**
 * Package archive format version constants.
 */
export const PROJECT_PACKAGE_VERSION = 1;
export const SUPPORTED_PACKAGE_VERSIONS = [1];
export const PROJECT_PACKAGE_EXTENSION = '.ubw';
export const PROJECT_PACKAGE_MIME_TYPE = 'application/x-urdu-book-writer-package';

/**
 * Backup phases for streaming progress reports.
 */
export type BackupPhase =
  | 'preparing'
  | 'exporting_content'
  | 'exporting_styles'
  | 'exporting_assets'
  | 'packaging'
  | 'finalizing'
  | 'completed';

export interface BackupProgress {
  phase: BackupPhase;
  percent: number; // 0 to 100
  currentItem?: string;
  totalItems?: number;
  processedItems?: number;
}

export interface ExcludedFontReport {
  fontId: FontId;
  fontName: string;
  family: string;
  reason: 'embedding_restricted' | 'license_restricted' | 'not_found';
  details: string;
}

export interface BackupComplianceReport {
  includedFonts: string[];
  excludedFonts: ExcludedFontReport[];
  warnings: string[];
}

export interface BackupResult {
  success: boolean;
  packageData?: Uint8Array;
  filename: string;
  fileSize: number;
  savedUri?: string;
  manifest: ProjectManifest;
  complianceReport: BackupComplianceReport;
}

export interface BackupOptions {
  onProgress?: (progress: BackupProgress) => void;
  signal?: AbortSignal;
  saveDirectlyToStorage?: boolean;
  destinationFilename?: string;
}

/**
 * Schema for checksums.json in the project package.
 */
export type PackageChecksums = Record<string, string>;
