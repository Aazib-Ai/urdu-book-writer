import { FontId } from '../ids';

export type FontScriptSupport = 'nastaliq' | 'naskh' | 'uthmani' | 'display' | 'ui';

export type FontLicense =
  | 'ofl'
  | 'apache'
  | 'gplv2fe'
  | 'crulp'
  | 'kfgqpc'
  | 'cc-by-sa'
  | 'unknown';

export type FontEmbeddingPermission = 'installable' | 'editable' | 'restricted' | 'noEmbedding';

export type FontSource = 'bundled' | 'imported';

export interface FontMetadata {
  id: FontId;
  name: string;
  family: string;
  style: 'regular' | 'bold' | 'italic';
  scriptSupport: FontScriptSupport;
  license: FontLicense;
  embeddingPermission: FontEmbeddingPermission;
  checksum: string; // SHA-256
  fileSize: number;
  glyphCount?: number;
  urduCoverage: boolean;
  arabicCoverage: boolean;
  quranicMarksCoverage: boolean;
  source: FontSource;
}

export type FontValidationResult = { valid: true } | { valid: false; error: FontValidationError };

export type FontValidationError =
  | { type: 'corrupt'; message: string }
  | { type: 'tooLarge'; message: string; size: number; limit: number }
  | { type: 'duplicateChecksum'; message: string; existingFontId: FontId }
  | { type: 'missingUrduGlyphs'; message: string; missingCodePoints: number[] }
  | { type: 'embeddingRestricted'; message: string };

export interface FontRegistry {
  fonts: Record<string, FontMetadata>;
}
