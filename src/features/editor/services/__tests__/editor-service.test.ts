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
          textRun: { text: 'Hello', spans: [] }
        }
      ]
    };
  });

  it('inserts text at caret position', () => {
    const command: EditorCommand = {
      type: 'InsertText',
      position: { blockId: 'block-1' as any, offset: 5 },
      text: ' World'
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
      direction: 'backward'
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);
    
    const p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('Hel');
  });

  it('splits block', () => {
    const command: EditorCommand = {
      type: 'SplitBlock',
      position: { blockId: 'block-1' as any, offset: 2 },
      newBlockId: 'block-2' as any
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
      textRun: { text: ' World', spans: [] }
    });
    
    const command: EditorCommand = {
      type: 'MergeBlocks',
      blockId: 'block-2' as any,
      previousBlockId: 'block-1' as any
    };
    const newDoc = EditorService.applyCommand(initialDoc, command);
    
    expect(newDoc.blocks).toHaveLength(1);
    const p = newDoc.blocks[0] as ContentBlock & { type: 'Paragraph' };
    expect(p.textRun.text).toBe('Hello World');
  });
});
