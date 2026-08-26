import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { OutlineNode, buildTree, addChild, removeChild, flattenTree } from '../../../domain/outline';
import { NodeId, generateId } from '../../../domain/ids';
import { DocumentHeading } from '../../../domain/content';
import { toUrduDigits } from '../../../utils/numerals';

export interface OutlineScreenProps {
  initialNodes: OutlineNode[];
  onSave: (nodes: OutlineNode[]) => void;
  onNavigateToNode?: (nodeId: string, blockId?: string, offset?: number) => void;
  bookTitle?: string;
  bookAuthor?: string;
  wordCounts?: Record<string, number>;
  nodeHeadings?: Record<string, DocumentHeading[]>;
}

export const OutlineScreen = ({
  initialNodes,
  onSave,
  onNavigateToNode,
  bookTitle,
  bookAuthor,
  wordCounts = {},
  nodeHeadings = {},
}: OutlineScreenProps) => {
  const { t } = useTranslation();
  const [nodes, setNodes] = useState<OutlineNode[]>(initialNodes);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [isReordering, setIsReordering] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [expandedHeadings, setExpandedHeadings] = useState<Record<string, boolean>>({});

  const handleAddChild = (parentId: string) => {
    const tree = buildTree(nodes);
    const newId = generateId<NodeId>();
    const newNode: OutlineNode = {
      id: newId,
      type: 'chapter',
      title: 'نیا باب',
      children: [],
      includeInExport: true,
    };

    const updatedTree = addChild(tree, parentId as NodeId, newNode);
    const flattened = flattenTree(updatedTree);
    setNodes(flattened);
    onSave(flattened);

    setEditingNodeId(newId);
    setEditingTitle('نیا باب');
  };

  const handleAddRoot = () => {
    const rootId = (nodes.length > 0 ? nodes[0]?.id : generateId<NodeId>()) as NodeId;
    handleAddChild(rootId);
  };

  const handleDelete = (id: string) => {
    Alert.alert('باب حذف کریں', 'کیا آپ واقعی اس باب کو حذف کرنا چاہتے ہیں؟', [
      { text: 'منسوخ', style: 'cancel' },
      {
        text: 'حذف کریں',
        style: 'destructive',
        onPress: () => {
          const tree = buildTree(nodes);
          const updatedTree = removeChild(tree, id as NodeId);
          const flattened = flattenTree(updatedTree);
          setNodes(flattened);
          onSave(flattened);
        },
      },
    ]);
  };

  const handleSaveEdit = () => {
    if (!editingNodeId) return;
    const updated = nodes.map((n) => (n.id === editingNodeId ? { ...n, title: editingTitle } : n));
    setNodes(updated);
    onSave(updated);
    setEditingNodeId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= nodes.length) return;

    const newNodes = [...nodes];
    const temp = newNodes[index];
    newNodes[index] = newNodes[targetIndex]!;
    newNodes[targetIndex] = temp!;

    setNodes(newNodes);
    onSave(newNodes);
  };

  const toggleHeadingExpand = (nodeId: string) => {
    setExpandedHeadings((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const filteredNodes = nodes.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getLocalizedNodeType = (type: string) => {
    switch (type) {
      case 'frontMatter':
        return 'مقدمہ / ابتدائیہ';
      case 'backMatter':
        return 'خاتمہ / مراجع';
      case 'specialPage':
        return 'خصوصی صفحہ';
      case 'part':
        return 'حصہ';
      case 'chapter':
        return 'باب';
      case 'section':
        return 'فصل';
      case 'contentBlock':
        return 'مواد';
      default:
        return type;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Book Context Banner */}
      {bookTitle && (
        <View style={styles.bookContextBar}>
          <View style={styles.bookContextInfo}>
            <Text style={styles.bookContextTitle}>📖 {bookTitle}</Text>
            {bookAuthor ? (
              <Text style={styles.bookContextAuthor}>مصنف: {bookAuthor}</Text>
            ) : (
              <Text style={styles.bookContextAuthor}>ابواب و فصول کی مجموعی ترتیب</Text>
            )}
          </View>
        </View>
      )}

      {/* Main Header */}
      <View style={styles.header}>
        <View style={styles.headerControls}>
          <TouchableOpacity
            style={[styles.headerBtn, isReordering && styles.headerBtnActive]}
            onPress={() => setIsReordering(!isReordering)}
          >
            <Text style={[styles.headerBtnText, isReordering && styles.headerBtnTextActive]}>
              {isReordering ? 'مکمل' : 'ترتیب'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerBtn, isSearchActive && styles.headerBtnActive]}
            onPress={() => {
              setIsSearchActive(!isSearchActive);
              if (isSearchActive) setSearchQuery('');
            }}
          >
            <Text style={[styles.headerBtnText, isSearchActive && styles.headerBtnTextActive]}>
              {isSearchActive ? 'بند کریں' : 'تلاش'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>{t('outline.title', 'خاکہ و ابواب')}</Text>
      </View>

      {/* Search Input */}
      {isSearchActive && (
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="ابواب میں تلاش کریں..."
            placeholderTextColor="#5D6D65"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      )}

      <ScrollView contentContainerStyle={styles.listContainer}>
        {filteredNodes.map((node, index) => {
          const wc = wordCounts[node.id] || 0;
          const headings = nodeHeadings[node.id] || [];
          const isExpanded = expandedHeadings[node.id] ?? false;

          return (
            <View key={node.id} style={styles.nodeItem}>
              {editingNodeId === node.id ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={styles.editInput}
                    value={editingTitle}
                    onChangeText={setEditingTitle}
                    autoFocus
                  />
                  <TouchableOpacity onPress={handleSaveEdit} style={styles.saveBtn}>
                    <Text style={styles.saveBtnText}>محفوظ</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.nodeContent}>
                  {/* Top Bar of Chapter Item */}
                  <View style={styles.nodeHeaderRow}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{getLocalizedNodeType(node.type)}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.titleArea}
                      onPress={() => onNavigateToNode?.(node.id)}
                    >
                      <Text style={styles.nodeTitle}>{node.title}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Chapter Meta & Headings Count */}
                  <View style={styles.nodeMetaRow}>
                    {headings.length > 0 && (
                      <TouchableOpacity
                        style={styles.headingsToggleBtn}
                        onPress={() => toggleHeadingExpand(node.id)}
                      >
                        <Text style={styles.headingsToggleText}>
                          {isExpanded ? '▲ عناوین چھپائیں' : `▼ عناوین (${toUrduDigits(headings.length)})`}
                        </Text>
                      </TouchableOpacity>
                    )}

                    <Text style={styles.wcText}>{toUrduDigits(wc)} الفاظ</Text>
                  </View>

                  {/* Expanded In-Chapter Headings */}
                  {isExpanded && headings.length > 0 && (
                    <View style={styles.inChapterHeadingsList}>
                      {headings.map((h) => (
                        <TouchableOpacity
                          key={h.id}
                          style={styles.headingRow}
                          onPress={() => onNavigateToNode?.(node.id, h.blockId, h.charOffset)}
                        >
                          <Text style={styles.headingBullet}>
                            {h.level === 1 ? '◆ H1' : h.level === 2 ? '◇ H2' : '▪ H3'}
                          </Text>
                          <Text style={styles.headingText} numberOfLines={1}>
                            {h.text}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Action Buttons */}
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      onPress={() => handleAddChild(node.id)}
                      style={styles.actionLink}
                    >
                      <Text style={styles.actionLinkText}>+ ذیلی باب</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setEditingNodeId(node.id);
                        setEditingTitle(node.title);
                      }}
                      style={styles.actionLink}
                    >
                      <Text style={styles.actionLinkSecondary}>تبدیل</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleDelete(node.id)}
                      style={styles.actionLink}
                    >
                      <Text style={styles.actionLinkDestructive}>حذف</Text>
                    </TouchableOpacity>

                    {isReordering && (
                      <View style={styles.reorderGroup}>
                        <TouchableOpacity
                          onPress={() => handleMove(index, 'up')}
                          disabled={index === 0}
                          style={[styles.moveBtn, index === 0 && styles.disabledMove]}
                        >
                          <Text style={styles.moveBtnText}>▲</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleMove(index, 'down')}
                          disabled={index === nodes.length - 1}
                          style={[
                            styles.moveBtn,
                            index === nodes.length - 1 && styles.disabledMove,
                          ]}
                        >
                          <Text style={styles.moveBtnText}>▼</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>
          );
        })}

        {/* Add New Root Chapter Button */}
        <TouchableOpacity style={styles.addRootBtn} onPress={handleAddRoot}>
          <Text style={styles.addRootBtnText}>+ نیا باب شامل کریں (Add Chapter)</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF1E8',
  },
  bookContextBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  bookContextInfo: {
    alignItems: 'center',
  },
  bookContextTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  bookContextAuthor: {
    fontSize: 11,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    marginTop: 2,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  headerControls: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  headerBtnActive: {
    backgroundColor: '#163E2B',
  },
  headerBtnText: {
    color: '#163E2B',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  headerBtnTextActive: {
    color: '#FFFFFF',
  },
  searchBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  searchInput: {
    height: 38,
    backgroundColor: '#F3F7EF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE5D7',
    paddingHorizontal: 12,
    color: '#18221E',
    textAlign: 'right',
    fontFamily: 'Noto Nastaliq Urdu',
    fontSize: 13,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  nodeItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE5D7',
    overflow: 'hidden',
  },
  nodeContent: {
    padding: 12,
  },
  nodeHeaderRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleArea: {
    flex: 1,
  },
  nodeTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
  },
  typeBadge: {
    backgroundColor: '#F3F7EF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  typeBadgeText: {
    fontSize: 10,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  nodeMetaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  wcText: {
    fontSize: 11,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  headingsToggleBtn: {
    paddingVertical: 2,
  },
  headingsToggleText: {
    fontSize: 11,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
  },
  inChapterHeadingsList: {
    backgroundColor: '#F3F7EF',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  headingRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  headingBullet: {
    fontSize: 10,
    color: '#163E2B',
    fontWeight: 'bold',
  },
  headingText: {
    fontSize: 12,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    flex: 1,
    textAlign: 'right',
  },
  actionsRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  actionLink: {
    paddingVertical: 2,
  },
  actionLinkText: {
    color: '#163E2B',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  actionLinkSecondary: {
    color: '#5D6D65',
    fontSize: 12,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  actionLinkDestructive: {
    color: '#DC2626',
    fontSize: 12,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  reorderGroup: {
    flexDirection: 'row',
    gap: 4,
    marginRight: 'auto',
  },
  moveBtn: {
    backgroundColor: '#F3F7EF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  disabledMove: {
    opacity: 0.3,
  },
  moveBtnText: {
    fontSize: 10,
    color: '#163E2B',
  },
  editRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 8,
    gap: 8,
  },
  editInput: {
    flex: 1,
    height: 38,
    backgroundColor: '#F3F7EF',
    borderRadius: 8,
    paddingHorizontal: 10,
    color: '#18221E',
    textAlign: 'right',
    fontFamily: 'Noto Nastaliq Urdu',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  saveBtn: {
    backgroundColor: '#163E2B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  addRootBtn: {
    marginTop: 10,
    backgroundColor: '#163E2B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addRootBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
