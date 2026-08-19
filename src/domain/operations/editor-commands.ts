import { BlockId } from '../ids';

export interface EditorPosition {
  blockId: BlockId;
  offset: number;
}

export interface EditorSelection {
  start: EditorPosition;
  end: EditorPosition;
}

export type EditorCommand =
  | { type: 'InsertText'; position: EditorPosition; text: string }
  | { type: 'DeleteText'; position: EditorPosition; length: number; direction: 'backward' | 'forward'; deletedText?: string }
  | { type: 'ReplaceText'; selection: EditorSelection; text: string; originalText?: string }
  | { type: 'SplitBlock'; position: EditorPosition; newBlockId: BlockId }
  | { type: 'MergeBlocks'; blockId: BlockId; previousBlockId: BlockId; mergeOffset?: number }
  | { type: 'CompoundCommand'; commands: EditorCommand[]; description?: string };

