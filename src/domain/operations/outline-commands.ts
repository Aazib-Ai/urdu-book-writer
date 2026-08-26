import { NodeId } from '../ids';
import { OutlineNode } from '../outline';

export type OutlineCommand =
  | { type: 'AddOutlineNode'; parentId: NodeId; node: OutlineNode; index?: number }
  | {
      type: 'RemoveOutlineNode';
      nodeId: NodeId;
      parentId: NodeId;
      node: OutlineNode;
      index: number;
    }
  | {
      type: 'MoveOutlineNode';
      nodeId: NodeId;
      oldParentId: NodeId;
      newParentId: NodeId;
      oldIndex: number;
      newIndex: number;
    }
  | { type: 'RenameOutlineNode'; nodeId: NodeId; oldTitle: string; newTitle: string };
