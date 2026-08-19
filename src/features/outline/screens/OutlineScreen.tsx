import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet, Switch, Alert } from 'react-native';
import {
  OutlineTree,
  OutlineNode,
  buildTree,
  addChild,
  
  renameNode,
  deleteNode,
  duplicateSubtree,
  toggleIncludeInExport,
  flattenTree,
  
} from '../../../domain/outline';
import { NodeId, generateId } from '../../../domain/ids';
import { OutlineSearch } from '../components/OutlineSearch';
import { ReorderMode } from '../components/ReorderMode';
import { Button } from '../../../design-system/components/Button';
import { TextField } from '../../../design-system/components/TextField';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';

interface OutlineScreenProps {
  initialNodes: OutlineNode[];
  onSave: (nodes: OutlineNode[]) => void;
  onNavigateToNode: (nodeId: string) => void;
  activeNodeId?: string;
}

export const OutlineScreen = ({
  initialNodes,
  onSave,
  onNavigateToNode,
  activeNodeId,
}: OutlineScreenProps) => {
  const [tree, setTree] = useState<OutlineTree>(() => buildTree(initialNodes));
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set([tree.rootId]));
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isReorderMode, setIsReorderMode] = useState(false);
  
  const { isRTL } = useRTL();

  // Dialog/modal states (simplified as inline or basic RN alerts for this scaffold)
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const toggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const flattenedVisibleNodes = useMemo(() => {
    const result: { node: OutlineNode; depth: number }[] = [];
    
    const traverse = (nodeId: NodeId, depth: number) => {
      const node = tree.nodes[nodeId as string];
      if (!node) return;
      
      result.push({ node, depth });
      
      if (expandedNodes.has(nodeId as string)) {
        for (const childId of node.children) {
          traverse(childId, depth + 1);
        }
      }
    };
    
    traverse(tree.rootId, 0);
    return result;
  }, [tree, expandedNodes]);

  const handleSave = (newTree: OutlineTree) => {
    setTree(newTree);
    onSave(flattenTree(newTree));
  };

  const handleAddChild = (parentId: string) => {
    const newId = generateId<NodeId>();
    const newNode: OutlineNode = {
      id: newId,
      type: 'chapter',
      title: 'نیا باب', // "New Chapter"
      children: [],
      includeInExport: true,
    };
    const newTree = addChild(tree, parentId as NodeId, newNode);
    handleSave(newTree);
    setExpandedNodes((prev) => new Set(prev).add(parentId));
  };

  const handleDelete = (nodeId: string) => {
    const node = tree.nodes[nodeId];
    if (!node) return;
    // Check subtree impact
    const descendantCount = flattenTree(tree, nodeId as NodeId).length - 1;
    Alert.alert(
      'نوڈ حذف کریں', // "Delete Node"
      `This will delete "${node.title}" and its ${descendantCount} descendants. This cannot be undone.`,
      [
        { text: 'منسوخ کریں', style: 'cancel' },
        { 
          text: 'حذف کریں', 
          style: 'destructive',
          onPress: () => {
            const newTree = deleteNode(tree, nodeId as NodeId);
            handleSave(newTree);
          }
        }
      ]
    );
  };

  const handleDuplicate = (nodeId: string) => {
    const newTree = duplicateSubtree(tree, nodeId as NodeId, () => generateId<NodeId>());
    handleSave(newTree);
  };

  const handleToggleExport = (nodeId: string) => {
    const newTree = toggleIncludeInExport(tree, nodeId as NodeId);
    handleSave(newTree);
  };

  if (isSearchVisible) {
    return (
      <OutlineSearch
        nodes={Object.values(tree.nodes)}
        onNodeSelect={(nodeId) => {
          setIsSearchVisible(false);
          // Auto-expand parents
          let current = tree.nodes[nodeId]?.parentId;
          const toExpand = new Set(expandedNodes);
          while (current) {
            toExpand.add(current);
            current = tree.nodes[current]?.parentId;
          }
          setExpandedNodes(toExpand);
          onNavigateToNode(nodeId);
        }}
        onCancel={() => setIsSearchVisible(false)}
      />
    );
  }

  const renderNode = ({ item }: { item: { node: OutlineNode; depth: number } }) => {
    const { node, depth } = item;
    const isRoot = node.id === tree.rootId;
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id as string);
    const isActive = node.id === activeNodeId;
    const indent = depth * 24;

    return (
      <View style={[
        styles.nodeContainer, 
        isActive && styles.activeNode,
        { paddingLeft: isRTL ? tokens.spacing[16] : indent + tokens.spacing[16],
          paddingRight: isRTL ? indent + tokens.spacing[16] : tokens.spacing[16] }
      ]}>
        <View style={[styles.nodeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {hasChildren ? (
            <TouchableOpacity
              onPress={() => toggleExpand(node.id as string)}
              style={styles.expandButton}
              accessibilityLabel={isExpanded ? 'Collapse' : 'Expand'}
            >
              <Text style={styles.expandIcon}>{isExpanded ? '▼' : (isRTL ? '◀' : '▶')}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.expandButtonPlaceholder} />
          )}

          <TouchableOpacity
            style={styles.nodeTitleContainer}
            onPress={() => onNavigateToNode(node.id as string)}
            onLongPress={() => setEditingNodeId(node.id as string)}
          >
            {editingNodeId === node.id ? (
              <TextField
                label=""
                value={editTitle || node.title}
                onChangeText={setEditTitle}
                onBlur={() => {
                  if (editTitle.trim()) {
                    handleSave(renameNode(tree, node.id as NodeId, editTitle.trim()));
                  }
                  setEditingNodeId(null);
                  setEditTitle('');
                }}
                autoFocus
              />
            ) : (
              <Text style={[styles.nodeTitle, isActive && styles.activeNodeText, { textAlign: isRTL ? 'right' : 'left' }]}>
                {node.title}
              </Text>
            )}
            <Text style={[styles.nodeType, { textAlign: isRTL ? 'right' : 'left' }]}>{node.type}</Text>
          </TouchableOpacity>
          
          {!isRoot && (
            <Switch
              value={node.includeInExport}
              onValueChange={() => handleToggleExport(node.id as string)}
              accessibilityLabel="Include in export"
            />
          )}
        </View>

        {isReorderMode && !isRoot && (
          <ReorderMode
            node={node}
            onMoveUp={() => {}} // TODO implement with moveNode
            onMoveDown={() => {}}
            onIndent={() => {}}
            onOutdent={() => {}}
            canMoveUp={true}
            canMoveDown={true}
            canIndent={true}
            canOutdent={true}
          />
        )}
        
        {!isReorderMode && (
          <View style={[styles.actionsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity onPress={() => handleAddChild(node.id as string)}><Text style={styles.actionText}>+ Add Child</Text></TouchableOpacity>
            {!isRoot && (
              <>
                <TouchableOpacity onPress={() => handleDuplicate(node.id as string)}><Text style={styles.actionText}>Duplicate</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(node.id as string)}><Text style={[styles.actionText, styles.dangerText]}>Delete</Text></TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Button label="تلاش" onPress={() => setIsSearchVisible(true)} variant="secondary" />
        <Button 
          label={isReorderMode ? 'Done' : 'Reorder'} 
          onPress={() => setIsReorderMode(!isReorderMode)} 
          variant="secondary" 
        />
      </View>
      <FlatList
        data={flattenedVisibleNodes}
        keyExtractor={(item) => item.node.id}
        renderItem={renderNode}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={11}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  header: {
    padding: tokens.spacing[16],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
    justifyContent: 'space-between',
  },
  nodeContainer: {
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.surface,
    paddingVertical: tokens.spacing[12],
  },
  activeNode: {
    backgroundColor: tokens.colors.light.surface,
  },
  nodeRow: {
    alignItems: 'center',
    marginBottom: tokens.spacing[8],
  },
  expandButton: {
    padding: tokens.spacing[8],
    width: 40,
    alignItems: 'center',
  },
  expandButtonPlaceholder: {
    width: 40,
  },
  expandIcon: {
    fontSize: 16,
    color: tokens.colors.light.textSecondary,
  },
  nodeTitleContainer: {
    flex: 1,
  },
  nodeTitle: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: '500',
    color: tokens.colors.light.text,
  },
  activeNodeText: {
    color: tokens.colors.light.primary,
  },
  nodeType: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  actionsRow: {
    paddingHorizontal: 40,
    gap: tokens.spacing[16],
  },
  actionText: {
    color: tokens.colors.light.primary,
    fontSize: tokens.typography.roles.caption.fontSize,
  },
  dangerText: {
    color: tokens.colors.light.error,
  },
});
