import { ReplaceEngine } from '../replace-engine';
import { SearchEngine } from '../search-engine';
import { ContentDocument, ContentBlock } from '../../../../domain/content';
import { OutlineTree } from '../../../../domain/outline';
import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';
import { EditorService } from '../../../editor/services/editor-service';

describe('ReplaceEngine', () => {
  let sampleDoc: ContentDocument;

  beforeEach(() => {
    sampleDoc = {
      id: 'doc-1',
      nodeId: 'node-1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b-1' as BlockId,
          textRun: {
            text: 'کتاب کا مطالعہ ہر طالب علم کے لیے ضروری ہے۔ کتاب انسان کی بہترین دوست ہے۔',
            spans: [],
          },
        },
      ],
    };
  });

  describe('replaceMatch (single replacement)', () => {
    it('replaces a single match and provides an invertible command', () => {
      const matches = SearchEngine.searchDocument(sampleDoc, 'کتاب');
      expect(matches).toHaveLength(2);

      const firstMatch = matches[0]!;
      const result = ReplaceEngine.replaceMatch(sampleDoc, firstMatch, 'رسالہ');

      expect(result).not.toBeNull();
      const updatedDoc = result!.updatedDocument;
      const block = updatedDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(block.textRun.text).toBe(
        'رسالہ کا مطالعہ ہر طالب علم کے لیے ضروری ہے۔ کتاب انسان کی بہترین دوست ہے۔'
      );

      // Verify undo
      const revertedDoc = EditorService.applyCommand(
        updatedDoc,
        result!.inverseCommand
      );
      const revertedBlock = revertedDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
      const originalBlock = sampleDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(revertedBlock.textRun.text).toBe(originalBlock.textRun.text);
    });

    it('handles empty replacement text (deletion of matched substring)', () => {
      const matches = SearchEngine.searchDocument(sampleDoc, 'ضروری ');
      expect(matches).toHaveLength(1);

      const result = ReplaceEngine.replaceMatch(sampleDoc, matches[0]!, '');
      expect(result).not.toBeNull();

      const block = result!.updatedDocument.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(block.textRun.text).toBe(
        'کتاب کا مطالعہ ہر طالب علم کے لیے ہے۔ کتاب انسان کی بہترین دوست ہے۔'
      );
    });

    it('rejects stale matches when document content has shifted', () => {
      const matches = SearchEngine.searchDocument(sampleDoc, 'کتاب');
      const staleMatch = { ...matches[0]!, matchedText: 'مختلف متن' };

      const result = ReplaceEngine.replaceMatch(sampleDoc, staleMatch, 'رسالہ');
      expect(result).toBeNull();
    });
  });

  describe('replaceAllInDocument', () => {
    it('replaces all matches in document with a single compound undo entry without offset drift', () => {
      const matches = SearchEngine.searchDocument(sampleDoc, 'کتاب');
      expect(matches).toHaveLength(2);

      const batchResult = ReplaceEngine.replaceAllInDocument(
        sampleDoc,
        matches,
        'علمی کتاب'
      );

      expect(batchResult.replacementCount).toBe(2);
      const updatedBlock = batchResult.updatedDocument.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(updatedBlock.textRun.text).toBe(
        'علمی کتاب کا مطالعہ ہر طالب علم کے لیے ضروری ہے۔ علمی کتاب انسان کی بہترین دوست ہے۔'
      );

      // Verify undo in a single compound step
      const undoneDoc = EditorService.applyCommand(
        batchResult.updatedDocument,
        batchResult.inverseCommand
      );
      const undoneBlock = undoneDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
      const originalBlock = sampleDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(undoneBlock.textRun.text).toBe(originalBlock.textRun.text);

      // Verify redo in a single compound step
      const redoneDoc = EditorService.applyCommand(
        undoneDoc,
        batchResult.compoundCommand
      );
      const redoneBlock = redoneDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(redoneBlock.textRun.text).toBe(
        'علمی کتاب کا مطالعہ ہر طالب علم کے لیے ضروری ہے۔ علمی کتاب انسان کی بہترین دوست ہے۔'
      );
    });
  });

  describe('replaceAllInBook', () => {
    const mockTree: OutlineTree = {
      rootId: 'root' as NodeId,
      nodes: {
        root: {
          id: 'root' as NodeId,
          type: 'part',
          title: 'کتاب',
          children: ['ch-1' as NodeId, 'ch-2' as NodeId],
          includeInExport: true,
        },
        'ch-1': {
          id: 'ch-1' as NodeId,
          parentId: 'root' as NodeId,
          type: 'chapter',
          title: 'باب 1',
          children: [],
          includeInExport: true,
        },
        'ch-2': {
          id: 'ch-2' as NodeId,
          parentId: 'root' as NodeId,
          type: 'chapter',
          title: 'باب 2',
          children: [],
          includeInExport: true,
        },
      },
    };

    it('replaces matches across multiple chapters and persists changes', async () => {
      const docStore: Record<string, ContentDocument> = {
        'ch-1': {
          id: 'doc-1',
          nodeId: 'ch-1' as NodeId,
          revision: 1 as RevisionNumber,
          blocks: [
            {
              type: 'Paragraph',
              id: 'b-1' as BlockId,
              textRun: { text: 'قدیم نسخہ', spans: [] },
            },
          ],
        },
        'ch-2': {
          id: 'doc-2',
          nodeId: 'ch-2' as NodeId,
          revision: 1 as RevisionNumber,
          blocks: [
            {
              type: 'Paragraph',
              id: 'b-2' as BlockId,
              textRun: { text: 'نایاب قدیم کتاب', spans: [] },
            },
          ],
        },
      };

      const loadDoc = async (nodeId: NodeId) => docStore[nodeId as string] ?? null;
      const saveDoc = async (doc: ContentDocument) => {
        docStore[doc.nodeId as string] = doc;
      };

      const matches = await SearchEngine.searchBook(mockTree, loadDoc, 'قدیم');
      expect(matches).toHaveLength(2);

      const bookResult = await ReplaceEngine.replaceAllInBook(
        mockTree,
        loadDoc,
        saveDoc,
        matches,
        'جدید'
      );

      expect(bookResult.affectedChaptersCount).toBe(2);
      expect(bookResult.totalReplacementsCount).toBe(2);

      const ch1Block = docStore['ch-1']!.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(ch1Block.textRun.text).toBe('جدید نسخہ');

      const ch2Block = docStore['ch-2']!.blocks[0] as ContentBlock & { type: 'Paragraph' };
      expect(ch2Block.textRun.text).toBe('نایاب جدید کتاب');
    });
  });
});
