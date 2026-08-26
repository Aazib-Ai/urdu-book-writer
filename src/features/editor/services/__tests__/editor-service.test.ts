import { EditorService } from '../editor-service';
import { ContentDocument, ContentBlock } from '../../../../domain/content';
import { EditorCommand } from '../../../../domain/operations/editor-commands';

describe('EditorService', () => {
  let initialDoc: ContentDocument;

  beforeEach(() => {
    initialDoc = {
      id: 'doc-1',
      nodeId: 'node-1' as any,
      revision: 1 as any,
      blocks: [
        {
          type: 'Paragraph',
          id: 'block-1' as any,
          textRun: { text: 'Hello', spans: [] },
        },
      ],
    };
  });

  it('inserts text at caret position', () => {
    const command: EditorCommand = {
      type: 'InsertText',
      position: { blockId: 'block-1' as any, offset: 5 },
      text: ' World',
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);

    expect(newDoc.revision).toBe(2);
    const p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('Hello World');
  });

  it('deletes text backward', () => {
    const command: EditorCommand = {
      type: 'DeleteText',
      position: { blockId: 'block-1' as any, offset: 5 },
      length: 2,
      direction: 'backward',
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);

    const p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('Hel');
  });

  it('splits block', () => {
    const command: EditorCommand = {
      type: 'SplitBlock',
      position: { blockId: 'block-1' as any, offset: 2 },
      newBlockId: 'block-2' as any,
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);

    expect(newDoc.blocks).toHaveLength(2);
    const p1 = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    const p2 = newDoc.blocks[1] as ContentBlock & { type: 'Paragraph' };
    expect(p1.textRun.text).toBe('He');
    expect(p2.textRun.text).toBe('llo');
  });

  it('merges blocks', () => {
    initialDoc.blocks.push({
      type: 'Paragraph',
      id: 'block-2' as any,
      textRun: { text: ' World', spans: [] },
    });

    const command: EditorCommand = {
      type: 'MergeBlocks',
      blockId: 'block-2' as any,
      previousBlockId: 'block-1' as any,
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);

    expect(newDoc.blocks).toHaveLength(1);
    const p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('Hello World');
  });

  it('ApplySpan adds bold and color spans to text and supports invert/undo', () => {
    const command: EditorCommand = {
      type: 'ApplySpan',
      blockId: 'block-1' as any,
      start: 0,
      end: 5,
      attributes: { bold: true, color: '#ff0000' },
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);
    const p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.spans[0]).toMatchObject({
      start: 0,
      end: 5,
      attributes: { bold: true, color: '#ff0000' },
    });

    const inverted = EditorService.invertCommand(initialDoc, command);
    expect(inverted).toMatchObject({
      type: 'RemoveSpan',
      blockId: 'block-1',
      start: 0,
      end: 5,
      attributeKeys: ['bold', 'color'],
    });
  });

  it('UpdateParagraphStyle updates heading style and alignment', () => {
    const command: EditorCommand = {
      type: 'UpdateParagraphStyle',
      blockId: 'block-1' as any,
      paragraphStyleId: 'heading-1',
      alignment: 'center',
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);
    const p = newDoc.blocks[0] as any;
    expect(p.paragraphStyleId).toBe('heading-1');
    expect(p.localParagraphOverrides.alignment).toBe('center');
  });

  it('ToggleList prefixes with bullet and Urdu numerals', () => {
    const commandBullet: EditorCommand = {
      type: 'ToggleList',
      blockId: 'block-1' as any,
      listType: 'bullet',
    };
    let newDoc = EditorService.applyCommand(initialDoc, commandBullet);
    let p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('• Hello');

    // Toggle again to remove
    newDoc = EditorService.applyCommand(newDoc, commandBullet);
    p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('Hello');

    const commandNumber: EditorCommand = {
      type: 'ToggleList',
      blockId: 'block-1' as any,
      listType: 'number',
    };
    newDoc = EditorService.applyCommand(newDoc, commandNumber);
    p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('۱. Hello');
  });
});
