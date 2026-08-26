import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';

export interface SelectionToolbarProps {
  onHeadingSelect: (level: 'H1' | 'H2' | 'H3' | 'normal') => void;
  onStyleSelect: (style: 'bold' | 'italic' | 'underline' | 'highlight') => void;
  onColorSelect?: (color: string) => void;
  onOpenDiacriticsModal?: () => void;
  onOpenAutoWritingModal?: () => void;
  onPromoteToChapter?: () => void;
  onBlockquote?: () => void;
  onPoetry?: () => void;
  onDelete?: () => void;
  onInsertLineBreak?: () => void;
}

export const SelectionToolbar: React.FC<SelectionToolbarProps> = ({
  onHeadingSelect,
  onStyleSelect,
  onOpenDiacriticsModal,
  onOpenAutoWritingModal,
  onPromoteToChapter,
  onBlockquote,
  onPoetry,
  onDelete,
  onInsertLineBreak,
}) => {
  return (
    <View style={styles.container} testID="selection-toolbar">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="always"
      >
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onStyleSelect('bold')}
          accessibilityLabel="جلی / موٹا (Bold)"
        >
          <Text style={styles.btnTextBold}>B</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onStyleSelect('italic')}
          accessibilityLabel="ترچھا (Italic)"
        >
          <Text style={styles.btnTextItalic}>I</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onStyleSelect('underline')}
          accessibilityLabel="خط کشیدہ (Underline)"
        >
          <Text style={styles.btnTextUnderline}>U</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onHeadingSelect('H1')}
          accessibilityLabel="عنوان اول (Heading 1)"
        >
          <Text style={styles.btnText}>H1</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onHeadingSelect('H2')}
          accessibilityLabel="ذیلی عنوان (Heading 2)"
        >
          <Text style={styles.btnText}>H2</Text>
        </TouchableOpacity>

        {onInsertLineBreak && (
          <TouchableOpacity
            style={[styles.actionBtn, styles.lineBreakBtn]}
            onPress={onInsertLineBreak}
            accessibilityLabel="سطر کا اختتام / نئی سطر (Line Cut-off / Break)"
            testID="btn-selection-line-break"
          >
            <Text style={styles.lineBreakText}>↵ سطر کٹ</Text>
          </TouchableOpacity>
        )}

        {onOpenDiacriticsModal && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onOpenDiacriticsModal}
            accessibilityLabel="اعراب سازی (Diacritics)"
          >
            <Text style={styles.btnText}>◌َ اعراب</Text>
          </TouchableOpacity>
        )}

        {onOpenAutoWritingModal && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onOpenAutoWritingModal}
            accessibilityLabel="خودکار تحریر (Auto Writing)"
          >
            <Text style={styles.btnText}>✨ خودکار</Text>
          </TouchableOpacity>
        )}

        {onPromoteToChapter && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onPromoteToChapter}
            accessibilityLabel="باب بنائیں (Promote to Chapter)"
          >
            <Text style={styles.btnText}>📑 باب</Text>
          </TouchableOpacity>
        )}

        {onPoetry && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onPoetry}
            accessibilityLabel="شعر / بیت (Poetry)"
          >
            <Text style={styles.btnText}>؏ شعر</Text>
          </TouchableOpacity>
        )}

        {onBlockquote && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onBlockquote}
            accessibilityLabel="اقتباس (Blockquote)"
          >
            <Text style={styles.btnText}>” اقتباس</Text>
          </TouchableOpacity>
        )}

        {onDelete && (
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={onDelete}
            accessibilityLabel="حذف (Delete)"
          >
            <Text style={styles.deleteText}>حذف</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E2922',
    borderRadius: 8,
    marginHorizontal: 12,
    marginBottom: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#2D3A32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lineBreakBtn: {
    backgroundColor: '#163E2B',
    borderColor: '#3D5A47',
    borderWidth: 1,
  },
  lineBreakText: {
    color: '#A7F3D0',
    fontSize: 12,
    fontWeight: 'bold',
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: '#4A5B50',
    marginHorizontal: 3,
  },
  btnText: {
    color: '#F4F7F4',
    fontSize: 12,
    fontWeight: '600',
  },
  btnTextBold: {
    color: '#F4F7F4',
    fontSize: 13,
    fontWeight: 'bold',
  },
  btnTextItalic: {
    color: '#F4F7F4',
    fontSize: 13,
    fontStyle: 'italic',
  },
  btnTextUnderline: {
    color: '#F4F7F4',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  deleteBtn: {
    backgroundColor: '#7F1D1D',
  },
  deleteText: {
    color: '#FECACA',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
