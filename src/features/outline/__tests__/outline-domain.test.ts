import {
  OutlineTree,
  OutlineNode,
  buildTree,
  addChild,
  renameNode,
  deleteNode,
  duplicateSubtree,
  moveNode,
  flattenTree,
} from '../../../domain/outline';
import { NodeId } from '../../../domain/ids';

describe('Outline Domain Operations', () => {
  let initialTree: OutlineTree;

  beforeEach(() => {
    const rootNode: OutlineNode = {
      id: 'root-id' as NodeId,
      type: 'part',
      title: 'Root',
      children: [],
      includeInExport: true,
    };
    initialTree = buildTree([rootNode]);
  });

  it('adds a child and builds correct hierarchy', () => {
    const childNode: OutlineNode = {
      id: 'child-1' as NodeId,
      type: 'chapter',
      title: 'Chapter 1',
      children: [],
      includeInExport: true,
    };
    const newTree = addChild(initialTree, 'root-id' as NodeId, childNode);
    expect(newTree.nodes['root-id']?.children).toContain('child-1');
    expect(newTree.nodes['child-1']?.parentId).toBe('root-id');
  });

  it('renames a node', () => {
    const newTree = renameNode(initialTree, 'root-id' as NodeId, 'New Root Name');
    expect(newTree.nodes['root-id']?.title).toBe('New Root Name');
  });

  it('rejects deletion of root node', () => {
    expect(() => deleteNode(initialTree, 'root-id' as NodeId)).toThrow();
  });

  it('deletes a node and its descendants', () => {
    let tree = addChild(initialTree, 'root-id' as NodeId, {
      id: 'c1' as NodeId,
      type: 'chapter',
      title: 'C1',
      children: [],
      includeInExport: true,
    });
    tree = addChild(tree, 'c1' as NodeId, {
      id: 's1' as NodeId,
      type: 'section',
      title: 'S1',
      children: [],
      includeInExport: true,
    });

    // Delete C1
    tree = deleteNode(tree, 'c1' as NodeId);

    expect(tree.nodes['c1']).toBeUndefined();
    expect(tree.nodes['s1']).toBeUndefined(); // descendant deleted
    expect(tree.nodes['root-id']?.children).not.toContain('c1');
  });

  it('duplicates a subtree with new ids', () => {
    let tree = addChild(initialTree, 'root-id' as NodeId, {
      id: 'c1' as NodeId,
      type: 'chapter',
      title: 'C1',
      children: [],
      includeInExport: true,
    });
    tree = addChild(tree, 'c1' as NodeId, {
      id: 's1' as NodeId,
      type: 'section',
      title: 'S1',
      children: [],
      includeInExport: true,
    });

    let newIdCounter = 1;
    tree = duplicateSubtree(tree, 'c1' as NodeId, () => `new-id-${newIdCounter++}` as NodeId);

    const rootChildren = tree.nodes['root-id']?.children ?? [];
    expect(rootChildren.length).toBe(2);

    const duplicateId = rootChildren[1]!;
    const duplicateNode = tree.nodes[duplicateId as string]!;

    expect(duplicateNode.title).toBe('C1 (Copy)');
    expect(duplicateNode.children.length).toBe(1);

    const childOfDuplicate = tree.nodes[duplicateNode.children[0] as string]!;
    expect(childOfDuplicate.title).toBe('S1'); // keeps original title internally
  });

  it('rejects move that creates a cycle', () => {
    let tree = addChild(initialTree, 'root-id' as NodeId, {
      id: 'c1' as NodeId,
      type: 'chapter',
      title: 'C1',
      children: [],
      includeInExport: true,
    });
    tree = addChild(tree, 'c1' as NodeId, {
      id: 's1' as NodeId,
      type: 'section',
      title: 'S1',
      children: [],
      includeInExport: true,
    });

    expect(() => moveNode(tree, 'c1' as NodeId, 's1' as NodeId, 0)).toThrow(
      'Move would create a cycle',
    );
  });

  it('moves node successfully', () => {
    let tree = addChild(initialTree, 'root-id' as NodeId, {
      id: 'c1' as NodeId,
      type: 'chapter',
      title: 'C1',
      children: [],
      includeInExport: true,
    });
    tree = addChild(tree, 'root-id' as NodeId, {
      id: 'c2' as NodeId,
      type: 'chapter',
      title: 'C2',
      children: [],
      includeInExport: true,
    });

    tree = moveNode(tree, 'c2' as NodeId, 'c1' as NodeId, 0);

    expect(tree.nodes['root-id']?.children).not.toContain('c2');
    expect(tree.nodes['c1']?.children).toContain('c2');
    expect(tree.nodes['c2']?.parentId).toBe('c1');
  });

  it('preserves multiple top-level nodes through buildTree and flattenTree', () => {
    const nodes: OutlineNode[] = [
      {
        id: 'frontMatter-id' as NodeId,
        type: 'frontMatter',
        title: 'Front Matter',
        children: [],
        includeInExport: true,
      },
      {
        id: 'chapter1-id' as NodeId,
        type: 'chapter',
        title: 'Chapter 1',
        children: [],
        includeInExport: true,
      },
    ];

    const tree = buildTree(nodes);
    expect(tree.rootId).toBe('__virtual_root__');

    const flattened = flattenTree(tree);
    expect(flattened.length).toBe(2);
    expect(flattened[0]?.id).toBe('frontMatter-id');
    expect(flattened[1]?.id).toBe('chapter1-id');
  });
});
