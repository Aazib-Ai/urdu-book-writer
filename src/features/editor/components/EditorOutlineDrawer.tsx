import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { DocumentHeading } from '../../../domain/content';
import { toUrduDigits } from '../../../utils/numerals';

export interface DocumentHeadingsDrawerProps {
  visible: boolean;
  onClose: () => void;
  headings: DocumentHeading[];
  onSelectHeading: (heading: DocumentHeading) => void;
  bookTitle?: string;
}

export const DocumentHeadingsDrawer: React.FC<DocumentHeadingsDrawerProps> = ({
  visible,
  onClose,
  headings,
  onSelectHeading,
  bookTitle = 'کتاب',
}) => {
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
              <Text style={styles.headerTitle}>فہرست عناوین (Document Headings)</Text>
              <Text style={styles.bookSubTitle}>📖 {bookTitle} • ({toUrduDigits(headings.length)} عناوین)</Text>
            </View>
          </View>

          {/* Headings List */}
          <FlatList
            data={headings}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>اس دستاویز میں فی الحال کوئی عنوان نہیں ملا۔</Text>
                <Text style={styles.emptySubText}>
                  گوگل ڈاکیومنٹس کی طرح عنوان منتخب کریں یا تحریر میں # یا 'عنوان:' لکھیں، وہ خود بخود یہاں نظر آئے گا۔
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.headingItem,
                  {
                    paddingRight: 14 + (item.level - 1) * 16,
                    borderRightColor: item.level === 1 ? '#163E2B' : item.level === 2 ? '#2D6A4F' : '#74C69D',
                  },
                ]}
                onPress={() => {
                  onSelectHeading(item);
                  onClose();
                }}
              >
                <View style={styles.headingContent}>
                  <Text style={styles.headingPrefix}>
                    {item.level === 1 ? '◆ H1' : item.level === 2 ? '◇ H2' : '▪ H3'}
                  </Text>
                  <Text style={[styles.headingTitle, item.level === 1 && styles.h1Text]} numberOfLines={1}>
                    {item.text}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export const EditorOutlineDrawer = DocumentHeadingsDrawer;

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
    minHeight: 320,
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
  listContent: {
    padding: 14,
    gap: 6,
  },
  headingItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F3F7EF',
    borderRightWidth: 3,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  headingContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headingPrefix: {
    fontSize: 11,
    color: '#163E2B',
    fontWeight: 'bold',
  },
  headingTitle: {
    fontSize: 14,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    flex: 1,
    textAlign: 'right',
  },
  h1Text: {
    fontWeight: 'bold',
    color: '#163E2B',
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 12,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'center',
    lineHeight: 20,
  },
});

