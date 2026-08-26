import { SearchEngine } from '../search-engine';
import { ContentDocument } from '../../../../domain/content';
import { OutlineTree } from '../../../../domain/outline';
import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';

describe('SearchEngine', () => {
  describe('findInText', () => {
    it('returns empty array for empty inputs', () => {
      expect(SearchEngine.findInText('', 'test')).toEqual([]);
      expect(SearchEngine.findInText('some text', '')).toEqual([]);
      expect(SearchEngine.findInText('some text', '   ')).toEqual([]);
    });

    it('matches exact literal text', () => {
      const text = 'کتاب کا نام اصول فقہ ہے';
      const results = SearchEngine.findInText(text, 'اصول فقہ');
      expect(results).toHaveLength(1);
      expect(results[0]?.matchedText).toBe('اصول فقہ');
      expect(results[0]?.offset).toBe(12);
      expect(results[0]?.matchLength).toBe(8);
    });

    it('matches Urdu text with diacritics / Harkat when query has no diacritics', () => {
      const text = 'یہ کِتَابُ الصَّلَاةِ کی شرح ہے';
      const results = SearchEngine.findInText(text, 'کتاب', { normalizeDiacritics: true });
      expect(results).toHaveLength(1);
      expect(results[0]?.matchedText).toBe('کِتَابُ');
      expect(results[0]?.offset).toBe(3);
      expect(results[0]?.matchLength).toBe(7);
    });

    it('matches Alef variants (آ, أ, إ, ٱ -> ا)', () => {
      const text = 'قرآن حکیم اور أصولِ تفسیر';
      const resultsQuran = SearchEngine.findInText(text, 'قران', { normalizeVariants: true });
      expect(resultsQuran).toHaveLength(1);
      expect(resultsQuran[0]?.matchedText).toBe('قرآن');

      const resultsUsul = SearchEngine.findInText(text, 'اصول', { normalizeVariants: true });
      expect(resultsUsul).toHaveLength(1);
      expect(resultsUsul[0]?.matchedText).toBe('أصولِ');
    });

    it('matches Yeh variants (ي, ى, ے -> ی) and Kaf variants (ك -> ک)', () => {
      const text = 'علي بن أبي طالب اور كِتَابے';
      const resultsAli = SearchEngine.findInText(text, 'علی', { normalizeVariants: true });
      expect(resultsAli).toHaveLength(1);
      expect(resultsAli[0]?.matchedText).toBe('علي');

      const resultsKitab = SearchEngine.findInText(text, 'کتابی', { normalizeVariants: true });
      expect(resultsKitab).toHaveLength(1);
      expect(resultsKitab[0]?.matchedText).toBe('كِتَابے');
    });

    it('matches Eastern Arabic numerals and ASCII digits bidirectionally', () => {
      const text = 'جلد ۱ صفحہ ۲۵ اور باب 3';
      const r1 = SearchEngine.findInText(text, '1', { normalizeDigits: true });
      expect(r1).toHaveLength(1);
      expect(r1[0]?.matchedText).toBe('۱');

      const r2 = SearchEngine.findInText(text, '۲۵', { normalizeDigits: true });
      expect(r2).toHaveLength(1);
      expect(r2[0]?.matchedText).toBe('۲۵');

      const r3 = SearchEngine.findInText(text, '۳', { normalizeDigits: true });
      expect(r3).toHaveLength(1);
      expect(r3[0]?.matchedText).toBe('3');
    });

    it('respects case sensitivity option for Latin text', () => {
      const text = 'Urdu and urdu Book Writer';
      const insensitive = SearchEngine.findInText(text, 'Urdu', { caseSensitive: false });
      expect(insensitive).toHaveLength(2);

      const sensitive = SearchEngine.findInText(text, 'Urdu', { caseSensitive: true });
      expect(sensitive).toHaveLength(1);
      expect(sensitive[0]?.matchedText).toBe('Urdu');
    });

    it('handles regex special metacharacters in query safely', () => {
      const text = 'کتاب (حصہ اول) [نوٹ: اہم!] $100 + 50*2 = ?';
      const r1 = SearchEngine.findInText(text, '(حصہ اول)');
      expect(r1).toHaveLength(1);
      expect(r1[0]?.matchedText).toBe('(حصہ اول)');

      const r2 = SearchEngine.findInText(text, '[نوٹ: اہم!]');
      expect(r2).toHaveLength(1);
      expect(r2[0]?.matchedText).toBe('[نوٹ: اہم!]');

      const r3 = SearchEngine.findInText(text, '$100 + 50*2 = ?');
      expect(r3).toHaveLength(1);
      expect(r3[0]?.matchedText).toBe('$100 + 50*2 = ?');
    });

    it('respects wholeWord search option', () => {
      const text = 'فقہ فقہی فقہاء تفقه';
      const partial = SearchEngine.findInText(text, 'فقہ', { wholeWord: false });
      expect(partial).toHaveLength(4);

      const exact = SearchEngine.findInText(text, 'فقہ', { wholeWord: true });
      expect(exact).toHaveLength(1);
      expect(exact[0]?.matchedText).toBe('فقہ');
    });
  });

  describe('searchDocument', () => {
    const mockDoc: ContentDocument = {
      id: 'doc-1',
      nodeId: 'node-1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Heading',
          id: 'b-1' as BlockId,
          level: 1,
          textRun: { text: 'باب اول: علم الفقہ کی تعریف', spans: [] },
        },
        {
          type: 'Paragraph',
          id: 'b-2' as BlockId,
          textRun: {
            text: 'فقہ اسلامی شریعت کا اہم ترین ستون ہے۔ فقہ کے لغوی معنی سمجھنے کے ہیں۔',
            spans: [],
          },
        },
        {
          type: 'PageBreak',
          id: 'b-3' as BlockId,
        },
      ],
    };

    it('searches blocks in document and returns structured results with previews', () => {
      const results = SearchEngine.searchDocument(mockDoc, 'فقہ', {}, 'باب اول');
      expect(results).toHaveLength(3);

      expect(results[0]?.blockId).toBe('b-1');
      expect(results[0]?.chapterNodeId).toBe('node-1');
      expect(results[0]?.chapterTitle).toBe('باب اول');
      expect(results[0]?.matchedText).toBe('فقہ');

      expect(results[1]?.blockId).toBe('b-2');
      expect(results[1]?.offset).toBe(0);

      expect(results[2]?.blockId).toBe('b-2');
      expect(results[2]?.offset).toBe(38);
    });
  });

  describe('searchBook', () => {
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
          title: 'پہلا باب',
          children: [],
          includeInExport: true,
        },
        'ch-2': {
          id: 'ch-2' as NodeId,
          parentId: 'root' as NodeId,
          type: 'chapter',
          title: 'دوسرا باب',
          children: [],
          includeInExport: true,
        },
      },
    };

    const docStore: Record<string, ContentDocument> = {
      'ch-1': {
        id: 'doc-ch1',
        nodeId: 'ch-1' as NodeId,
        revision: 1 as RevisionNumber,
        blocks: [
          {
            type: 'Paragraph',
            id: 'b-1' as BlockId,
            textRun: { text: 'اسلام دین فطرت ہے', spans: [] },
          },
        ],
      },
      'ch-2': {
        id: 'doc-ch2',
        nodeId: 'ch-2' as NodeId,
        revision: 1 as RevisionNumber,
        blocks: [
          {
            type: 'Paragraph',
            id: 'b-2' as BlockId,
            textRun: { text: 'تاریخِ اسلام کے سنہرے ابواب', spans: [] },
          },
        ],
      },
    };

    it('searches across multiple chapters in outline tree', async () => {
      const loadDoc = async (nodeId: NodeId) => docStore[nodeId as string] ?? null;

      const results = await SearchEngine.searchBook(mockTree, loadDoc, 'اسلام');
      expect(results).toHaveLength(2);
      expect(results[0]?.chapterNodeId).toBe('ch-1');
      expect(results[0]?.chapterTitle).toBe('پہلا باب');
      expect(results[1]?.chapterNodeId).toBe('ch-2');
      expect(results[1]?.chapterTitle).toBe('دوسرا باب');
    });
  });
});
