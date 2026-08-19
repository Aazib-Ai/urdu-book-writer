import { ContentDocument, ContentBlock } from '../../../domain/content';
import { EditorCommand } from '../../../domain/operations/editor-commands';
import { RevisionNumber } from '../../../domain/ids';

export class EditorService {
  public static applyCommand(doc: ContentDocument, command: EditorCommand): ContentDocument {
    const blocks = [...doc.blocks];
    
    switch (command.type) {
      case 'InsertText': {
        const blockIndex = blocks.findIndex(b => b.type !== 'PageBreak' && b.id === command.position.blockId);
        if (blockIndex === -1) return doc;
        
        const block = blocks[blockIndex];
        if (!block || block.type === 'PageBreak' || !('textRun' in block)) return doc;

        const textRun = { ...block.textRun };
        const chars = Array.from(textRun.text);
        chars.splice(command.position.offset, 0, command.text);
        textRun.text = chars.join('');

        // Adjust spans (basic adjustment)
        textRun.spans = textRun.spans.map(span => {
          if (span.start >= command.position.offset) {
            return { ...span, start: span.start + Array.from(command.text).length, end: span.end + Array.from(command.text).length };
          }
          if (span.end > command.position.offset) {
            return { ...span, end: span.end + Array.from(command.text).length };
          }
          return span;
        });

        blocks[blockIndex] = { ...block, textRun } as ContentBlock;
        break;
      }
      case 'DeleteText': {
        const blockIndex = blocks.findIndex(b => b.type !== 'PageBreak' && b.id === command.position.blockId);
        if (blockIndex === -1) return doc;
        
        const block = blocks[blockIndex];
        if (!block || block.type === 'PageBreak' || !('textRun' in block)) return doc;

        const textRun = { ...block.textRun };
        const chars = Array.from(textRun.text);
        
        let deleteStart = command.position.offset;
        if (command.direction === 'backward') {
          deleteStart = Math.max(0, command.position.offset - command.length);
        }
        
        chars.splice(deleteStart, command.length);
        textRun.text = chars.join('');

        blocks[blockIndex] = { ...block, textRun } as ContentBlock;
        break;
      }
      case 'SplitBlock': {
        const blockIndex = blocks.findIndex(b => b.type !== 'PageBreak' && b.id === command.position.blockId);
        if (blockIndex === -1) return doc;
        
        const block = blocks[blockIndex];
        if (!block || block.type === 'PageBreak' || !('textRun' in block)) return doc;

        const text = block.textRun.text;
        const chars = Array.from(text);
        
        const beforeText = chars.slice(0, command.position.offset).join('');
        const afterText = chars.slice(command.position.offset).join('');
        
        blocks[blockIndex] = { 
          ...block, 
          textRun: { ...block.textRun, text: beforeText } 
        } as ContentBlock;
        
        const newBlock: ContentBlock = {
          type: 'Paragraph',
          id: command.newBlockId,
          textRun: { text: afterText, spans: [] } // For simplicity, not splitting spans perfectly yet
        };
        
        blocks.splice(blockIndex + 1, 0, newBlock);
        break;
      }
      case 'MergeBlocks': {
        const blockIndex = blocks.findIndex(b => b.type !== 'PageBreak' && b.id === command.blockId);
        const prevBlockIndex = blocks.findIndex(b => b.type !== 'PageBreak' && b.id === command.previousBlockId);
        
        if (blockIndex === -1 || prevBlockIndex === -1) return doc;
        
        const block = blocks[blockIndex];
        const prevBlock = blocks[prevBlockIndex];
        
        if (!block || !prevBlock || block.type === 'PageBreak' || prevBlock.type === 'PageBreak' || !('textRun' in block) || !('textRun' in prevBlock)) return doc;

        const newText = prevBlock.textRun.text + block.textRun.text;
        blocks[prevBlockIndex] = {
          ...prevBlock,
          textRun: { ...prevBlock.textRun, text: newText }
        } as ContentBlock;
        
        blocks.splice(blockIndex, 1);
        break;
      }
      case 'ReplaceText': {
        const blockIndex = blocks.findIndex(b => b.type !== 'PageBreak' && b.id === command.selection.start.blockId);
        if (blockIndex === -1) return doc;

        const block = blocks[blockIndex];
        if (!block || block.type === 'PageBreak' || !('textRun' in block)) return doc;

        const textRun = { ...block.textRun };
        const chars = Array.from(textRun.text);
        const startOffset = Math.max(0, command.selection.start.offset);
        const endOffset = Math.max(startOffset, command.selection.end.offset);
        const deleteCount = endOffset - startOffset;

        chars.splice(startOffset, deleteCount, command.text);
        textRun.text = chars.join('');

        const insertedLength = Array.from(command.text).length;
        const delta = insertedLength - deleteCount;

        textRun.spans = textRun.spans.map(span => {
          if (span.start >= endOffset) {
            return { ...span, start: span.start + delta, end: span.end + delta };
          }
          if (span.end > startOffset) {
            return { ...span, end: Math.max(span.start, span.end + delta) };
          }
          return span;
        });

        blocks[blockIndex] = { ...block, textRun } as ContentBlock;
        break;
      }
      case 'CompoundCommand': {
        let currentDoc = doc;
        for (const subCmd of command.commands) {
          currentDoc = EditorService.applyCommand(currentDoc, subCmd);
        }
        return currentDoc;
      }
    }
    
    return { ...doc, blocks, revision: (doc.revision + 1) as unknown as RevisionNumber };
  }

  public static invertCommand(doc: ContentDocument, command: EditorCommand): EditorCommand | null {
    const blocks = doc.blocks;
    
    switch (command.type) {
      case 'InsertText': {
        return {
          type: 'DeleteText',
          position: command.position,
          length: Array.from(command.text).length,
          direction: 'forward',
          deletedText: command.text
        };
      }
      case 'DeleteText': {
        const block = blocks.find(b => b.id === command.position.blockId);
        if (!block || block.type === 'PageBreak' || !('textRun' in block)) return null;
        
        const chars = Array.from(block.textRun.text);
        let deleteStart = command.position.offset;
        if (command.direction === 'backward') {
          deleteStart = Math.max(0, command.position.offset - command.length);
        }
        const deletedText = chars.slice(deleteStart, deleteStart + command.length).join('');
        
        return {
          type: 'InsertText',
          position: { blockId: command.position.blockId, offset: deleteStart },
          text: deletedText
        };
      }
      case 'SplitBlock': {
        return {
          type: 'MergeBlocks',
          blockId: command.newBlockId,
          previousBlockId: command.position.blockId,
          mergeOffset: command.position.offset
        };
      }
      case 'MergeBlocks': {
        const prevBlock = blocks.find(b => b.id === command.previousBlockId);
        if (!prevBlock || prevBlock.type === 'PageBreak' || !('textRun' in prevBlock)) return null;
        const mergeOffset = command.mergeOffset ?? Array.from(prevBlock.textRun.text).length;
        return {
          type: 'SplitBlock',
          position: { blockId: command.previousBlockId, offset: mergeOffset },
          newBlockId: command.blockId
        };
      }
      case 'ReplaceText': {
        const block = blocks.find(b => b.id === command.selection.start.blockId);
        if (!block || block.type === 'PageBreak' || !('textRun' in block)) return null;
        
        const chars = Array.from(block.textRun.text);
        const startOffset = command.selection.start.offset;
        const endOffset = command.selection.end.offset;
        const originalText = command.originalText ?? chars.slice(startOffset, endOffset).join('');
        const replacementLength = Array.from(command.text).length;
        
        return {
          type: 'ReplaceText',
          selection: {
            start: { blockId: command.selection.start.blockId, offset: startOffset },
            end: { blockId: command.selection.start.blockId, offset: startOffset + replacementLength }
          },
          text: originalText,
          originalText: command.text
        };
      }
      case 'CompoundCommand': {
        const invertedCommands: EditorCommand[] = [];
        let currentDoc = doc;
        for (const subCmd of command.commands) {
          const inv = EditorService.invertCommand(currentDoc, subCmd);
          if (inv) {
            invertedCommands.unshift(inv);
          }
          currentDoc = EditorService.applyCommand(currentDoc, subCmd);
        }
        return {
          type: 'CompoundCommand',
          commands: invertedCommands,
          description: command.description
        };
      }
    }
    return null;
  }
}
