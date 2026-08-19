import { ProjectManifest } from '../../../domain/project-manifest';
import { BackupComplianceReport } from './package';

export type RestorePhase =
  | 'reading'
  | 'validating_security'
  | 'verifying_checksums'
  | 'validating_schema'
  | 'importing_database'
  | 'importing_assets'
  | 'finalizing'
  | 'completed';

export interface RestoreProgress {
  phase: RestorePhase;
  percent: number; // 0 to 100
  currentItem?: string;
}

export interface MissingFontWarning {
  fontFamily: string;
  referencedIn: string[];
}

export interface RestorePreview {
  title: string;
  author: string;
  description: string;
  locale: string;
  schemaVersion: number;
  chapterCount: number;
  assetCount: number;
  missingFonts: MissingFontWarning[];
  archiveSize: number;
  manifest: ProjectManifest;
}

export interface RestoreResult {
  success: boolean;
  restoredProject?: ProjectManifest;
  warnings: string[];
  missingFonts: MissingFontWarning[];
  complianceReport?: BackupComplianceReport;
  error?: string;
}

export interface RestoreOptions {
  onProgress?: (progress: RestoreProgress) => void;
  signal?: AbortSignal;
  /**
   * If true, keeps original project ID if no collision exists.
   * Default is false (always assigns new UUID to prevent accidental mutation).
   */
  preserveOriginalId?: boolean;
}

export class RestoreError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'RestoreError';
  }
}
