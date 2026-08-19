import { ContentDocument, ContentBlock } from '../../../domain/content';
import { OutlineTree } from '../../../domain/outline';
import { NodeId } from '../../../domain/ids';
import { EditorCommand } from '../../../domain/operations/editor-commands';
import { EditorService } from '../../editor/services/editor-service';
import { SearchResult } from '../models/search-models';

export interface ReplaceResult {
  updatedDocument: ContentDocument;
  command: EditorCommand;
  inverseCommand: EditorCommand;
}

export interface BatchReplaceResult {
  updatedDocument: ContentDocument;
  compoundCommand: EditorCommand;
  inverseCommand: EditorCommand;
  replacementCount: number;
}

export interface BookReplaceResult {
  affectedChaptersCount: number;
  totalReplacementsCount: number;
  updatedDocuments: Map<NodeId, ContentDocument>;
}

/**
 * Unicode-safe replace engine for Urdu and Arabic manuscripts.
 * All replacements are executed as reversible domain operations.
 */
export class ReplaceEngine {
  /**
   * Replaces a single SearchResult within a ContentDocument.
   * Checks for stale revisions to ensure text integrity.
   */
  public static replaceMatch(
    doc: ContentDocument,
    match: SearchResult,
    replacementText: string
  ): ReplaceResult | null {
    if (!doc || !match) return null;

    const block = doc.blocks.find(
      (b: ContentBlock) => b.type !== 'PageBreak' && b.id === match.blockId
    );
    if (!block || block.type === 'PageBreak' || !('textRun' in block)) {
      return null;
    }

    // Verify match is not stale
    const chars = Array.from(block.textRun.text);
    const existingSlice = chars
      .slice(match.offset, match.offset + match.matchLength)
      .join('');

    // If slice doesn't match original matched text, target is stale
    if (existingSlice !== match.matchedText) {
      return null;
    }

    const command: EditorCommand = {
      type: 'ReplaceText',
      selection: {
        start: { blockId: match.blockId, offset: match.offset },
        end: { blockId: match.blockId, offset: match.offset + match.matchLength },
      },
      text: replacementText,
      originalText: match.matchedText,
    };

    const inverseCommand = EditorService.invertCommand(doc, command);
    if (!inverseCommand) return null;

    const updatedDocument = EditorService.applyCommand(doc, command);

    return {
      updatedDocument,
      command,
      inverseCommand,
    };
  }

  /**
   * Replaces all specified matches within a single ContentDocument as a single compound undo entry.
   * Processes replacements in reverse order of offset within each block to avoid offset shifting.
   */
  public static replaceAllInDocument(
    doc: ContentDocument,
    matches: SearchResult[],
    replacementText: string
  ): BatchReplaceResult {
    if (!doc || !matches || matches.length === 0) {
      return {
        updatedDocument: doc,
        compoundCommand: { type: 'CompoundCommand', commands: [] },
        inverseCommand: { type: 'CompoundCommand', commands: [] },
        replacementCount: 0,
      };
    }

    // Filter matches belonging to this document
    const docMatches = matches.filter((m) => m.chapterNodeId === doc.nodeId);
    if (docMatches.length === 0) {
      return {
        updatedDocument: doc,
        compoundCommand: { type: 'CompoundCommand', commands: [] },
        inverseCommand: { type: 'CompoundCommand', commands: [] },
        replacementCount: 0,
      };
    }

    // Sort matches: first by block index descending, then by offset descending
    const sortedMatches = [...docMatches].sort((a, b) => {
      if (a.blockIndex !== b.blockIndex) {
        return b.blockIndex - a.blockIndex;
      }
      return b.offset - a.offset;
    });

    const commands: EditorCommand[] = [];
    let currentDoc = doc;

    for (const match of sortedMatches) {
      const block = currentDoc.blocks.find(
        (b: ContentBlock) => b.type !== 'PageBreak' && b.id === match.blockId
      );
      if (!block || block.type === 'PageBreak' || !('textRun' in block)) {
        continue;
      }

      // Check for stale match
      const chars = Array.from(block.textRun.text);
      const existingSlice = chars
        .slice(match.offset, match.offset + match.matchLength)
        .join('');

      if (existingSlice !== match.matchedText) {
        continue; // Skip stale match
      }

      const replaceCmd: EditorCommand = {
        type: 'ReplaceText',
        selection: {
          start: { blockId: match.blockId, offset: match.offset },
          end: {
            blockId: match.blockId,
            offset: match.offset + match.matchLength,
          },
        },
        text: replacementText,
        originalText: match.matchedText,
      };

      commands.push(replaceCmd);
      currentDoc = EditorService.applyCommand(currentDoc, replaceCmd);
    }

    const compoundCommand: EditorCommand = {
      type: 'CompoundCommand',
      commands,
      description: `Replace all (${commands.length} occurrences)`,
    };

    const compoundInverse = EditorService.invertCommand(doc, compoundCommand) ?? {
      type: 'CompoundCommand',
      commands: [],
    };

    return {
      updatedDocument: currentDoc,
      compoundCommand,
      inverseCommand: compoundInverse,
      replacementCount: commands.length,
    };
  }

  /**
   * Replaces all matches across all chapters in a book, saving each updated document.
   */
  public static async replaceAllInBook(
    tree: OutlineTree,
    loadDocument: (nodeId: NodeId) => Promise<ContentDocument | null>,
    saveDocument: (doc: ContentDocument) => Promise<void>,
    matches: SearchResult[],
    replacementText: string
  ): Promise<BookReplaceResult> {
    if (!tree || !matches || matches.length === 0) {
      return {
        affectedChaptersCount: 0,
        totalReplacementsCount: 0,
        updatedDocuments: new Map(),
      };
    }

    // Group matches by chapterNodeId
    const matchesByChapter = new Map<NodeId, SearchResult[]>();
    for (const match of matches) {
      const list = matchesByChapter.get(match.chapterNodeId) || [];
      list.push(match);
      matchesByChapter.set(match.chapterNodeId, list);
    }

    let affectedChaptersCount = 0;
    let totalReplacementsCount = 0;
    const updatedDocuments = new Map<NodeId, ContentDocument>();

    for (const [nodeId, chapterMatches] of matchesByChapter.entries()) {
      const doc = await loadDocument(nodeId);
      if (!doc) continue;

      const batchResult = ReplaceEngine.replaceAllInDocument(
        doc,
        chapterMatches,
        replacementText
      );

      if (batchResult.replacementCount > 0) {
        await saveDocument(batchResult.updatedDocument);
        updatedDocuments.set(nodeId, batchResult.updatedDocument);
        affectedChaptersCount++;
        totalReplacementsCount += batchResult.replacementCount;
      }
    }

    return {
      affectedChaptersCount,
      totalReplacementsCount,
      updatedDocuments,
    };
  }
}
