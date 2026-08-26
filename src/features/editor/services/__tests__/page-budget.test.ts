import { calculatePageBudget } from '../page-budget';
import { ContentDocument } from '../../../../domain/content';
import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';

describe('calculatePageBudget', () => {
  it('returns default budget for empty document', () => {
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [],
    };
    const result = calculatePageBudget(doc);
    expect(result.pageCount).toBe(1);
    expect(result.totalHeight).toBe(0);
    expect(result.fillPercentage).toBe(0);
    expect(result.status).toBe('normal');
    expect(result.pageBoundaries).toEqual([]);
  });

  it('calculates height and lines for normal text', () => {
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'A short text', spans: [] } },
      ],
    };
    // 1 line -> default fontSize=16, lh=1.5 -> 24 height.
    const result = calculatePageBudget(doc);
    expect(result.totalHeight).toBe(24);
    expect(result.pageCount).toBe(1);
    expect(result.fillPercentage).toBe((24 / 800) * 100);
    expect(result.remainingLines).toBe(Math.floor((800 - 24) / 24));
    expect(result.status).toBe('normal');
    expect(result.pageBoundaries).toEqual([]);
  });

  it('determines page breaks on explicit PageBreak', () => {
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'First page', spans: [] } },
        { type: 'PageBreak', id: 'b2' as BlockId },
        { type: 'Paragraph', id: 'b3' as BlockId, textRun: { text: 'Second page', spans: [] } },
      ],
    };
    const result = calculatePageBudget(doc);
    expect(result.pageCount).toBe(2);
    expect(result.totalHeight).toBe(48); // two paragraphs
    expect(result.pageBoundaries).toEqual([{ pageNumber: 2, blockIndex: 1 }]);
  });

  it('handles estimated continuous height overflow with long block', () => {
    const text = 'a'.repeat(1000);
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [{ type: 'Paragraph', id: 'b1' as BlockId, textRun: { text, spans: [] } }],
    };
    const result = calculatePageBudget(doc, {
      fontSize: 10,
      lineHeightMultiplier: 2, // 20
      pageHeight: 800,
      charsPerLine: 10,
    });

    expect(result.pageCount).toBe(3);
    expect(result.totalHeight).toBe(2000); // 100 lines * 20

    expect(result.pageBoundaries).toEqual([
      { pageNumber: 2, blockIndex: 0, charOffset: 400 },
      { pageNumber: 3, blockIndex: 0, charOffset: 800 },
    ]);
    expect(result.currentPage).toBe(3);
  });

  it('sets status to near_limit or overflow', () => {
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Image',
          id: 'img' as BlockId,
          assetId: 'a' as any,
          placement: 'block',
          heightPoints: 750,
        },
      ],
    };
    const result = calculatePageBudget(doc, { pageHeight: 800 });
    expect(result.fillPercentage).toBe((750 / 800) * 100);
    expect(result.status).toBe('near_limit');

    const doc2: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Image',
          id: 'img' as BlockId,
          assetId: 'a' as any,
          placement: 'block',
          heightPoints: 850,
        },
      ],
    };
    const result2 = calculatePageBudget(doc2, { pageHeight: 800 });
    expect(result2.fillPercentage).toBe((850 / 800) * 100);
    expect(result2.status).toBe('overflow');
  });

  it('places large blocks on a new page if it doesnt fit on current', () => {
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'A short text', spans: [] } },
        {
          type: 'Image',
          id: 'img' as BlockId,
          assetId: 'a' as any,
          placement: 'block',
          heightPoints: 790,
        },
      ],
    };
    const result = calculatePageBudget(doc, { pageHeight: 800 });
    expect(result.pageCount).toBe(2);
    expect(result.pageBoundaries).toEqual([{ pageNumber: 2, blockIndex: 1 }]);
    expect(result.currentPage).toBe(2);
  });

  it('respects currentBlockIndex option for currentPage', () => {
    const doc: ContentDocument = {
      id: '1' as any,
      nodeId: 'node1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'First page', spans: [] } },
        { type: 'PageBreak', id: 'b2' as BlockId },
        { type: 'Paragraph', id: 'b3' as BlockId, textRun: { text: 'Second page', spans: [] } },
      ],
    };
    const result = calculatePageBudget(doc, { currentBlockIndex: 0 });
    expect(result.currentPage).toBe(1);
  });
});
