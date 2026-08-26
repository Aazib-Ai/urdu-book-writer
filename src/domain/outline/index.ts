import { NodeId } from '../ids';

export type OutlineNodeType =
  | 'part'
  | 'chapter'
  | 'section'
  | 'frontMatter'
  | 'backMatter'
  | 'specialPage'
  | 'contentBlock';

export interface OutlineNode {
  id: NodeId;
  parentId?: NodeId;
  type: OutlineNodeType;
  title: string;
  children: NodeId[];
  includeInExport: boolean;
  numberingOverride?: string;
}

export interface OutlineTree {
  rootId: NodeId;
  nodes: Record<string, OutlineNode>;
}

export function buildTree(nodesList: OutlineNode[]): OutlineTree {
  const nodes: Record<string, OutlineNode> = {};
  const rootCandidates: NodeId[] = [];

  for (const node of nodesList) {
    nodes[node.id as string] = { ...(node as OutlineNode), children: node.children || [] };
    if (!node.parentId) {
      rootCandidates.push(node.id);
    }
  }

  for (const node of Object.values(nodes)) {
    if (node.parentId && nodes[node.parentId as string]) {
      const parent = nodes[node.parentId as string];
      if (parent && !parent.children.includes(node.id)) {
        parent.children.push(node.id);
      }
    }
  }

  let rootId: NodeId;
  if (rootCandidates.length === 0) {
    const defaultRoot: OutlineNode = {
      id: 'root' as NodeId,
      type: 'part',
      title: 'کتاب کا خاکہ',
      children: [],
      includeInExport: true,
    };
    nodes[defaultRoot.id as string] = defaultRoot;
    rootId = defaultRoot.id;
  } else if (rootCandidates.length === 1) {
    rootId = rootCandidates[0] as NodeId;
  } else {
    rootId = '__virtual_root__' as NodeId;
    nodes[rootId as string] = {
      id: rootId,
      type: 'part',
      title: 'Virtual Root',
      children: rootCandidates,
      includeInExport: false,
    };
  }

  return { rootId, nodes };
}

export function addChild(tree: OutlineTree, parentId: NodeId, child: OutlineNode): OutlineTree {
  const parent = tree.nodes[parentId as string];
  if (!parent) return tree;

  return {
    ...tree,
    nodes: {
      ...tree.nodes,
      [parentId as string]: {
        ...parent,
        children: [...parent.children, child.id],
      },
      [child.id as string]: { ...child, parentId },
    },
  };
}

export function addSibling(
  tree: OutlineTree,
  siblingId: NodeId,
  newNode: OutlineNode,
): OutlineTree {
  const sibling = tree.nodes[siblingId as string];
  if (!sibling || !sibling.parentId) return tree;

  const parent = tree.nodes[sibling.parentId as string];
  if (!parent) return tree;

  const siblingIndex = parent.children.indexOf(siblingId);
  const newChildren = [...parent.children];
  newChildren.splice(siblingIndex + 1, 0, newNode.id);

  return {
    ...tree,
    nodes: {
      ...tree.nodes,
      [parent.id as string]: {
        ...parent,
        children: newChildren,
      },
      [newNode.id as string]: { ...newNode, parentId: parent.id },
    },
  };
}

export function renameNode(tree: OutlineTree, nodeId: NodeId, newTitle: string): OutlineTree {
  const node = tree.nodes[nodeId as string];
  if (!node) return tree;

  return {
    ...tree,
    nodes: {
      ...tree.nodes,
      [nodeId as string]: {
        ...(node as OutlineNode),
        title: newTitle,
      },
    },
  };
}

export function toggleIncludeInExport(tree: OutlineTree, nodeId: NodeId): OutlineTree {
  const node = tree.nodes[nodeId as string];
  if (!node) return tree;

  return {
    ...tree,
    nodes: {
      ...tree.nodes,
      [nodeId as string]: {
        ...(node as OutlineNode),
        includeInExport: !node.includeInExport,
      },
    },
  };
}

export function deleteNode(tree: OutlineTree, nodeId: NodeId): OutlineTree {
  if (nodeId === tree.rootId) {
    throw new Error('Cannot delete the root node.');
  }

  const node = tree.nodes[nodeId as string];
  if (!node) return tree;

  const nodes = { ...tree.nodes };

  const queue = [nodeId];
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentNode = nodes[currentId as string];
    if (currentNode && currentNode.children) {
      queue.push(...currentNode.children);
    }
    delete nodes[currentId as string];
  }

  if (node.parentId) {
    const parent = nodes[node.parentId as string];
    if (parent) {
      nodes[node.parentId as string] = {
        ...parent,
        children: parent.children.filter((id) => id !== nodeId),
      };
    }
  }

  return { rootId: tree.rootId, nodes };
}

export function duplicateSubtree(
  tree: OutlineTree,
  nodeId: NodeId,
  generateNewId: () => NodeId,
): OutlineTree {
  const node = tree.nodes[nodeId as string];
  if (!node || !node.parentId) return tree;

  const newNodes = { ...tree.nodes };

  function cloneRecursively(currentId: NodeId, parentId: NodeId | undefined): NodeId {
    const original = tree.nodes[currentId as string];
    if (!original) throw new Error('Original node not found');

    const newId = generateNewId();
    const clonedChildren = original.children.map((childId) => cloneRecursively(childId, newId));

    newNodes[newId as string] = {
      ...original,
      id: newId,
      parentId,
      title: currentId === nodeId ? `${original.title} (Copy)` : original.title,
      children: clonedChildren,
    };

    return newId;
  }

  const newSubtreeRootId = cloneRecursively(nodeId, node.parentId);

  const parent = newNodes[node.parentId as string];
  if (!parent) return tree;

  const siblingIndex = parent.children.indexOf(nodeId);
  const newChildren = [...parent.children];
  newChildren.splice(siblingIndex + 1, 0, newSubtreeRootId);

  newNodes[parent.id as string] = {
    ...parent,
    children: newChildren,
  };

  return { rootId: tree.rootId, nodes: newNodes };
}

function hasCycle(
  nodes: Record<string, OutlineNode>,
  startId: NodeId,
  targetParentId: NodeId,
): boolean {
  let currentId: NodeId | undefined = targetParentId;
  while (currentId) {
    if (currentId === startId) return true;
    currentId = nodes[currentId as string]?.parentId;
  }
  return false;
}

function getDepth(nodes: Record<string, OutlineNode>, nodeId: NodeId): number {
  let depth = 0;
  let currentId = nodes[nodeId as string]?.parentId;
  while (currentId) {
    depth++;
    currentId = nodes[currentId as string]?.parentId;
  }
  return depth;
}

export function moveNode(
  tree: OutlineTree,
  nodeId: NodeId,
  targetParentId: NodeId,
  newIndex: number,
): OutlineTree {
  if (nodeId === tree.rootId) return tree;

  const node = tree.nodes[nodeId as string];
  const targetParent = tree.nodes[targetParentId as string];

  if (!node || !targetParent) return tree;

  if (hasCycle(tree.nodes, nodeId, targetParentId)) {
    throw new Error('Move would create a cycle.');
  }

  if (getDepth(tree.nodes, targetParentId) >= 10) {
    throw new Error('Maximum outline depth exceeded.');
  }

  const nodes = { ...tree.nodes };

  if (node.parentId) {
    const oldParent = nodes[node.parentId as string];
    if (oldParent) {
      nodes[oldParent.id as string] = {
        ...oldParent,
        children: oldParent.children.filter((id) => id !== nodeId),
      };
    }
  }

  const newChildren = [...targetParent.children];
  newChildren.splice(newIndex, 0, nodeId);

  nodes[targetParentId as string] = {
    ...targetParent,
    children: newChildren,
  };

  nodes[nodeId as string] = {
    ...(node as OutlineNode),
    parentId: targetParentId,
  };

  return { rootId: tree.rootId, nodes };
}

export function flattenTree(tree: OutlineTree, nodeId: NodeId = tree.rootId): OutlineNode[] {
  const result: OutlineNode[] = [];
  const node = tree.nodes[nodeId as string];
  if (!node) return result;

  if (nodeId === '__virtual_root__') {
    for (const childId of node.children) {
      result.push(...flattenTree(tree, childId));
    }
    return result;
  }

  result.push(node);
  for (const childId of node.children) {
    result.push(...flattenTree(tree, childId));
  }
  return result;
}

export const removeChild = deleteNode;
