import { SupportedEncoding } from '../utils/encoding';
import { ProjectId, NodeId } from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ContentDocument } from '../../../domain/content';

export type ParagraphSplitMode = 'blank-line' | 'newline';

export type TextImportMode = 'create-project' | 'append-chapter';

export interface TextImportPreview {
  detectedEncoding: SupportedEncoding;
  confidence: number;
  hasBom: boolean;
  sampleText: string;
  estimatedParagraphCount: number;
  totalByteSize: number;
  hasDecodingErrors: boolean;
}

export interface CreateProjectImportOptions {
  mode: 'create-project';
  title: string;
  author?: string;
  description?: string;
  encoding?: SupportedEncoding;
  splitMode: ParagraphSplitMode;
  baseStyleId?: string;
}

export interface AppendChapterImportOptions {
  mode: 'append-chapter';
  projectId: ProjectId;
  targetNodeId: NodeId;
  encoding?: SupportedEncoding;
  splitMode: ParagraphSplitMode;
  baseStyleId?: string;
}

export type TextImportOptions = CreateProjectImportOptions | AppendChapterImportOptions;

export interface TextImportResult {
  success: boolean;
  importedParagraphCount: number;
  project?: ProjectManifest;
  updatedDocument?: ContentDocument;
  /**
   * For undo capability when appending to chapter
   */
  previousDocumentState?: ContentDocument;
  error?: string;
}
