import {
  ProjectId,
  NodeId,
  BlockId,
  RevisionNumber,
  StyleId,
  generateId,
} from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { OutlineNode } from '../../../domain/outline';
import { ContentDocument, ContentBlock } from '../../../domain/content';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  PageConfigRepository,
  StyleRepository,
} from '../../../domain/repositories';
import { getPagePresetById } from '../../../domain/page-presets';
import { getTypographyThemeById } from '../../../domain/typography-presets';
import { SupportedEncoding, detectEncoding, decodeText } from '../utils/encoding';
import {
  TextImportPreview,
  TextImportOptions,
  TextImportResult,
  ParagraphSplitMode,
} from '../models/text-import';
import { IBackupFileAdapter } from './file-system-adapter';

/**
 * Service for securely importing plain text into projects.
 * Supports Unicode UTF-8 (with/without BOM), UTF-16, Windows-1256 (Arabic/Urdu legacy ANSI),
 * configurable paragraph splitting, pre-import preview, and atomic/undoable execution.
 */
export class TextImportService {
  constructor(
    private projectRepo: ProjectRepository,
    private outlineRepo: OutlineRepository,
    private contentRepo: ContentRepository,
    private pageConfigRepo?: PageConfigRepository,
    private styleRepo?: StyleRepository,
    private fileAdapter?: IBackupFileAdapter,
  ) {}

  /**
   * Inspects raw bytes to detect encoding and generate a safe preview snippet.
   */
  async previewTextFile(
    source: Uint8Array | string,
    maxPreviewChars = 600,
  ): Promise<TextImportPreview> {
    const bytes =
      typeof source === 'string' && this.fileAdapter
        ? await this.fileAdapter.readFile(source)
        : (source as Uint8Array);

    const detection = detectEncoding(bytes);
    let sample = detection.sampleText;
    if (sample.length > maxPreviewChars) {
      sample = sample.slice(0, maxPreviewChars) + '...';
    }

    // Estimate paragraphs using standard blank line splitting
    let estimatedParagraphs = 1;
    try {
      const fullText = decodeText(bytes, detection.encoding);
      const paragraphs = this.splitIntoParagraphs(fullText, 'blank-line');
      estimatedParagraphs = Math.max(1, paragraphs.length);
    } catch {
      // If full decode fails, use sample-based estimation
      estimatedParagraphs = Math.max(1, sample.split(/\n\s*\n/).length);
    }

    return {
      detectedEncoding: detection.encoding,
      confidence: detection.confidence,
      hasBom: detection.hasBom,
      sampleText: sample,
      estimatedParagraphCount: estimatedParagraphs,
      totalByteSize: bytes.length,
      hasDecodingErrors: detection.hasErrors,
    };
  }

  /**
   * Imports text from raw bytes or a file path according to the specified options.
   */
  async importText(
    source: Uint8Array | string,
    options: TextImportOptions,
  ): Promise<TextImportResult> {
    const bytes =
      typeof source === 'string' && this.fileAdapter
        ? await this.fileAdapter.readFile(source)
        : (source as Uint8Array);

    // 1. Determine encoding
    const encoding: SupportedEncoding = options.encoding || detectEncoding(bytes).encoding;

    // 2. Strictly decode text (never silently replaces with U+FFFD)
    const rawText = decodeText(bytes, encoding);

    // 3. Split into paragraphs
    const paragraphs = this.splitIntoParagraphs(rawText, options.splitMode);
    if (paragraphs.length === 0) {
      paragraphs.push('');
    }

    // 4. Create blocks
    const contentBlocks: ContentBlock[] = paragraphs.map((para) => ({
      type: 'Paragraph',
      id: generateId<BlockId>(),
      textRun: {
        text: para,
        spans: [],
      },
    }));

    if (options.mode === 'create-project') {
      return this.importAsNewProject(
        options.title,
        options.author,
        options.description,
        contentBlocks,
      );
    } else {
      return this.appendToChapter(options.projectId, options.targetNodeId, contentBlocks);
    }
  }

  /**
   * Splits raw text into paragraphs based on user preference.
   */
  splitIntoParagraphs(text: string, mode: ParagraphSplitMode): string[] {
    // Normalize line endings to \n
    const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    if (mode === 'blank-line') {
      // Split on 2 or more consecutive newlines
      return normalized
        .split(/\n\s*\n+/)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
    } else {
      // Split on every newline
      return normalized
        .split('\n')
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
    }
  }

  private async importAsNewProject(
    title: string,
    author: string | undefined,
    description: string | undefined,
    blocks: ContentBlock[],
  ): Promise<TextImportResult> {
    const trimmedTitle = (title || '').trim();
    if (!trimmedTitle) {
      throw new Error('Project title cannot be empty');
    }

    const projectId = generateId<ProjectId>();
    const pagePreset = getPagePresetById('demy-8vo');
    const themePreset = getTypographyThemeById('classic-nastaliq');

    const manifest: ProjectManifest = {
      id: projectId,
      title: trimmedTitle,
      author: (author || '').trim(),
      description: (description || '').trim(),
      locale: 'ur',
      schemaVersion: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      styleSheetId: themePreset.styleSheet.id as StyleId,
      pageConfigurationId: 'demy-8vo',
    };

    const chapterNodeId = generateId<NodeId>();
    const chapterNode: OutlineNode = {
      id: chapterNodeId,
      type: 'chapter',
      title: 'پہلا باب',
      children: [],
      includeInExport: true,
    };

    const chapterDoc: ContentDocument = {
      id: generateId(),
      nodeId: chapterNodeId,
      revision: 1 as RevisionNumber,
      blocks,
    };

    // Persist
    if (this.pageConfigRepo) {
      await this.pageConfigRepo.save(projectId, pagePreset.config);
    }
    if (this.styleRepo) {
      await this.styleRepo.saveStyleSheet(projectId, themePreset.styleSheet);
    }
    await this.outlineRepo.saveTree(projectId, [chapterNode]);
    await this.contentRepo.saveDocument(chapterDoc);
    await this.projectRepo.create(manifest);

    return {
      success: true,
      importedParagraphCount: blocks.length,
      project: manifest,
      updatedDocument: chapterDoc,
    };
  }

  private async appendToChapter(
    projectId: ProjectId,
    nodeId: NodeId,
    newBlocks: ContentBlock[],
  ): Promise<TextImportResult> {
    const existingDoc = await this.contentRepo.loadDocument(nodeId);
    let previousState: ContentDocument | undefined;
    let updatedDoc: ContentDocument;

    if (existingDoc) {
      previousState = JSON.parse(JSON.stringify(existingDoc));
      // Filter out empty initial placeholder paragraph if existing document is empty
      const existingNonEmpty = existingDoc.blocks.filter((b) => {
        if (b.type === 'Paragraph') {
          return b.textRun.text.trim().length > 0;
        }
        return true;
      });

      updatedDoc = {
        ...existingDoc,
        revision: ((existingDoc.revision || 1) + 1) as RevisionNumber,
        blocks: [...existingNonEmpty, ...newBlocks],
      };
    } else {
      updatedDoc = {
        id: generateId(),
        nodeId,
        revision: 1 as RevisionNumber,
        blocks: newBlocks,
      };
    }

    await this.contentRepo.saveDocument(updatedDoc);

    // Update project timestamp
    const manifest = await this.projectRepo.findById(projectId);
    if (manifest) {
      await this.projectRepo.update({
        ...manifest,
        updatedAt: Date.now(),
      });
    }

    return {
      success: true,
      importedParagraphCount: newBlocks.length,
      updatedDocument: updatedDoc,
      previousDocumentState: previousState,
    };
  }
}
