import { 
  contentDocumentToSpannable, 
  spannableToContentDocument, 
  applyDiacriticToText, 
  FlatSpannableDoc 
} from '../spannable-adapter';
import { ContentDocument } from '../../../../domain/content';
import { NodeId, RevisionNumber, BlockId } from '../../../../domain/ids';

describe('Spannable Adapter', () => {
  it('converts document to flat text and back preserving attributes', () => {
    const doc: ContentDocument = {
      id: 'doc-1',
      nodeId: 'node-1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          id: 'block-1' as BlockId,
          type: 'Heading',
          level: 1,
          textRun: {
            text: 'Hello Title',
            spans: [
              { start: 0, end: 5, attributes: { bold: true } }
            ]
          }
        },
        {
          id: 'block-2' as BlockId,
          type: 'Paragraph',
          textRun: {
            text: 'This is a test paragraph.',
            spans: [
              { start: 10, end: 14, attributes: { italic: true, color: 'red', fontId: 'Jameel Noori' } }
            ]
          }
        }
      ]
    };

    const flat = contentDocumentToSpannable(doc);
    expect(flat.rawText).toBe('Hello Title\nThis is a test paragraph.');
    expect(flat.spans).toEqual([
      { start: 0, end: 11, styleType: 'heading' },
      { start: 0, end: 5, bold: true, italic: undefined, underline: undefined, color: undefined, fontFamily: undefined, fontSizeMultiplier: undefined },
      { start: 22, end: 26, bold: undefined, italic: true, underline: undefined, color: 'red', fontFamily: 'Jameel Noori', fontSizeMultiplier: undefined }
    ]);

    const reconstructed = spannableToContentDocument(flat, doc);
    expect(reconstructed.blocks.length).toBe(2);
    const b0 = reconstructed.blocks[0];
    const b1 = reconstructed.blocks[1];

    expect(b0?.type).toBe('Heading');
    if (b0 && b0.type === 'Heading') {
      expect(b0.textRun.text).toBe('Hello Title');
      expect(b0.textRun.spans[0]?.attributes.bold).toBe(true);
    }

    expect(b1?.type).toBe('Paragraph');
    if (b1 && b1.type === 'Paragraph') {
      expect(b1.textRun.text).toBe('This is a test paragraph.');
      expect(b1.textRun.spans[0]?.attributes.italic).toBe(true);
      expect(b1.textRun.spans[0]?.attributes.color).toBe('red');
    }
  });

  it('attaches single-letter diacritic properly', () => {
    const text = 'ایمانداری';
    // Position after 'م' which is at index 2 (ا, ی, م)
    // Wait, indices:
    // 0: ا
    // 1: ی
    // 2: م
    // cursor at 3
    const result = applyDiacriticToText(text, { start: 3, end: 3 }, 'َ'); // Zabar
    expect(result.newText).toBe('ایمَانداری');
    expect(result.newSelection.start).toBe(4);
  });

  it('handles block splitting and merging (adding/deleting newlines)', () => {
    const doc: ContentDocument = {
      id: 'doc-2',
      nodeId: 'node-2' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          id: 'b-1' as BlockId,
          type: 'Paragraph',
          textRun: {
            text: 'First line\nSecond line',
            spans: []
          }
        }
      ]
    };
    
    // Simulate user deleting newline
    const flat: FlatSpannableDoc = {
      rawText: 'First lineSecond line',
      spans: [],
      blocksMeta: [
        { blockId: 'b-1', type: 'Paragraph', startOffset: 0, endOffset: 21 }
      ]
    };

    const result = spannableToContentDocument(flat, doc);
    expect(result.blocks.length).toBe(1);
    const firstBlock = result.blocks[0];
    expect(firstBlock?.type).toBe('Paragraph');
    if (firstBlock && firstBlock.type === 'Paragraph') {
      expect(firstBlock.textRun.text).toBe('First lineSecond line');
    }
  });
});
