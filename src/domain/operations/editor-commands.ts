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
  | {
      type: 'DeleteText';
      position: EditorPosition;
      length: number;
      direction: 'backward' | 'forward';
      deletedText?: string;
    }
  | { type: 'ReplaceText'; selection: EditorSelection; text: string; originalText?: string }
  | { type: 'SplitBlock'; position: EditorPosition; newBlockId: BlockId }
  | { type: 'MergeBlocks'; blockId: BlockId; previousBlockId: BlockId; mergeOffset?: number }
  | { type: 'CompoundCommand'; commands: EditorCommand[]; description?: string }
  | {
      type: 'ApplySpan';
      blockId: BlockId;
      start: number;
      end: number;
      attributes: {
        bold?: boolean;
        italic?: boolean;
        underline?: boolean;
        color?: string;
        fontSize?: number;
      };
    }
  | {
      type: 'RemoveSpan';
      blockId: BlockId;
      start: number;
      end: number;
      attributeKeys?: Array<'bold' | 'italic' | 'underline' | 'color' | 'fontSize'>;
    }
  | {
      type: 'UpdateParagraphStyle';
      blockId: BlockId;
      paragraphStyleId?: string;
      alignment?: 'right' | 'center' | 'left' | 'justified';
      direction?: 'rtl' | 'ltr';
    }
  | { type: 'ToggleList'; blockId: BlockId; listType: 'bullet' | 'number' | 'check' };
