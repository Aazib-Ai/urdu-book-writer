import { BlockId } from '../ids';
import { EditorSelection } from './editor-commands';

export type StyleCommand =
  | { type: 'ApplyStyle'; selection: EditorSelection; styleId: string; previousStyleId?: string }
  | { type: 'ApplyBlockStyle'; blockId: BlockId; styleId: string; previousStyleId?: string };
