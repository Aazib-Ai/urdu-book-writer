import { ContentDocument } from '../../../domain/content';
import { EditorPosition, EditorSelection } from '../../../domain/operations/editor-commands';

export type SaveStatus = 'clean' | 'pending' | 'saving' | 'saved' | 'error';

export interface EditorState {
  document: ContentDocument | null;
  caretPosition: EditorPosition | null;
  selection: EditorSelection | null;
  saveStatus: SaveStatus;
  isComposing: boolean;
}
