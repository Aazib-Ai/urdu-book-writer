import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { OutlineNode } from '../../../domain/outline';
import { DocumentHeading } from '../../../domain/content';
import { toUrduDigits } from '../../../utils/numerals';

export interface EditorOutlineDrawerProps {
  visible: boolean;
  onClose: () => void;
  outlineNodes: OutlineNode[];
  activeNodeId: string;
  headings: DocumentHeading[];
  onSelectChapter: (nodeId: string) => void;
  onSelectHeading: (heading: DocumentHeading) => void;
  onCreateChapter?: (title: string, parentId?: string) => void;
  onPromoteHeadingToOutline?: (headingText: string) => void;
  bookTitle?: string;
}

export const EditorOutlineDrawer: React.FC<EditorOutlineDrawerProps> = ({
  visible,
  onClose,
  outlineNodes,
  activeNodeId,
  headings,
  onSelectChapter,
  onSelectHeading,
  onCreateChapter,
  onPromoteHeadingToOutline,
  bookTitle = 'کتاب',
}) => {
  const [activeTab, setActiveTab] = useState<'chapters' | 'headings'>('chapters');
  const [newChapterTitle, setNewChapterTitle] = useState('');

  const handleAddChapter = () => {
    if (newChapterTitle.trim() && onCreateChapter) {
      onCreateChapter(newChapterTitle.trim());
      setNewChapterTitle('');
    }
  };

  const getLocalizedNodeType = (type: string) => {
    switch (type) {
      case 'chapter':
        return 'باب';
      case 'section':
        return 'فصل';
      case 'part':
        return 'حصہ';
      default:
        return type;
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.drawerContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
            <View style={styles.titleArea}>
              <Text style={styles.headerTitle}>کتاب کا خاکہ و ابواب</Text>
              <Text style={styles.bookSubTitle}>📖 {bookTitle}</Text>
            </View>
          </View>

          {/* Tab Switcher */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'headings' && styles.tabBtnActive]}
              onPress={() => setActiveTab('headings')}
            >
              <Text style={[styles.tabText, activeTab === 'headings' && styles.tabTextActive]}>
                📌 اس باب کے عناوین ({toUrduDigits(headings.length)})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'chapters' && styles.tabBtnActive]}
              onPress={() => setActiveTab('chapters')}
            >
              <Text style={[styles.tabText, activeTab === 'chapters' && styles.tabTextActive]}>
                📚 تمام ابواب ({toUrduDigits(outlineNodes.length)})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Create Chapter Input in Chapters Tab */}
          {activeTab === 'chapters' && onCreateChapter && (
            <View style={styles.addChapterRow}>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={handleAddChapter}
                accessibilityLabel="Create Chapter"
              >
                <Text style={styles.addBtnText}>+ نیا باب</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={newChapterTitle}
                onChangeText={setNewChapterTitle}
                placeholder="نئے باب کا عنوان..."
                placeholderTextColor="#5D6D65"
              />
            </View>
          )}

          {/* Content Lists */}
          {activeTab === 'chapters' ? (
            <FlatList
              data={outlineNodes}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const isActive = item.id === activeNodeId;
                return (
                  <TouchableOpacity
                    style={[styles.chapterItem, isActive && styles.chapterItemActive]}
                    onPress={() => {
                      onSelectChapter(item.id);
                      onClose();
                    }}
                  >
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{getLocalizedNodeType(item.type)}</Text>
                    </View>
                    <Text
                      style={[styles.chapterTitle, isActive && styles.chapterTitleActive]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          ) : (
            <FlatList
              data={headings}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>اس باب میں فی الحال کوئی عنوان نہیں ملا۔</Text>
                  <Text style={styles.emptySubText}>
                    تحریر میں # یا 'فصل:' یا 'عنوان:' لکھ کر عنوان شامل کریں، وہ خود بخود یہاں نظر آئے
                    گا۔
                  </Text>
                </View>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.headingItem, { paddingRight: 12 + (item.level - 1) * 14 }]}
                  onPress={() => {
                    onSelectHeading(item);
                    onClose();
                  }}
                >
                  {onPromoteHeadingToOutline && (
                    <TouchableOpacity
                      style={styles.promoteBtn}
                      onPress={() => {
                        onPromoteHeadingToOutline(item.text);
                        onClose();
                      }}
                      accessibilityLabel="Make chapter"
                    >
                      <Text style={styles.promoteBtnText}>+ باب بنائیں</Text>
                    </TouchableOpacity>
                  )}
                  <View style={styles.headingContent}>
                    <Text style={styles.headingPrefix}>
                      {item.level === 1 ? '◆ H1' : item.level === 2 ? '◇ H2' : '▪ H3'}
                    </Text>
                    <Text style={styles.headingTitle} numberOfLines={1}>
                      {item.text}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  drawerContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '75%',
    minHeight: 380,
    borderWidth: 1,
    borderColor: '#DCE5D7',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  titleArea: {
    alignItems: 'flex-end',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  bookSubTitle: {
    fontSize: 11,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  closeText: {
    fontSize: 16,
    color: '#5D6D65',
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row-reverse',
    backgroundColor: '#EDF1E8',
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  tabBtnActive: {
    backgroundColor: '#163E2B',
  },
  tabText: {
    fontSize: 12,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  addChapterRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginTop: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    height: 38,
    backgroundColor: '#F3F7EF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE5D7',
    paddingHorizontal: 10,
    color: '#18221E',
    textAlign: 'right',
    fontFamily: 'Noto Nastaliq Urdu',
    fontSize: 12,
  },
  addBtn: {
    backgroundColor: '#163E2B',
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
    fontSize: 12,
  },
  listContent: {
    padding: 14,
    gap: 6,
  },
  chapterItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  chapterItemActive: {
    borderColor: '#163E2B',
    backgroundColor: '#EDF1E8',
  },
  chapterTitle: {
    fontSize: 14,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    flex: 1,
    textAlign: 'right',
    marginLeft: 8,
  },
  chapterTitleActive: {
    color: '#163E2B',
    fontWeight: 'bold',
  },
  badge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  badgeText: {
    fontSize: 10,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  headingItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  headingContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  headingPrefix: {
    fontSize: 10,
    color: '#163E2B',
    fontWeight: 'bold',
  },
  headingTitle: {
    fontSize: 13,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    flex: 1,
    textAlign: 'right',
  },
  promoteBtn: {
    backgroundColor: '#EDF1E8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DCE5D7',
    marginLeft: 6,
  },
  promoteBtnText: {
    fontSize: 10,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptySubText: {
    fontSize: 11,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'center',
    lineHeight: 18,
  },
});
