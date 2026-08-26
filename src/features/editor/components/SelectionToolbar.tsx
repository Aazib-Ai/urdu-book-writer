import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';

export interface SelectionToolbarProps {
  onHeadingSelect: (level: 'Title' | 'Subtitle' | 'H1' | 'H2' | 'H3' | 'normal') => void;
  onStyleSelect: (style: 'bold' | 'italic' | 'underline' | 'highlight') => void;
  onColorSelect?: (color: string) => void;
  onFontSelect?: (font: string) => void;
  onFontSizeSelect?: (multiplier: number) => void;
  onInsertDiacritic?: (char: string) => void;
  onOpenDiacriticsModal?: () => void;
  onOpenAutoWritingModal?: () => void;
  onBlockquote?: () => void;
  onPoetry?: () => void;
  onDelete?: () => void;
  onInsertLineBreak?: () => void;
}

const COLORS = [
  { label: 'Black', hex: '#000000' },
  { label: 'Emerald Green', hex: '#163E2B' },
  { label: 'Royal Navy', hex: '#1E3A8A' },
  { label: 'Ruby Red', hex: '#991B1B' },
  { label: 'Gold', hex: '#B45309' },
];

const FONTS = [
  'Noto Nastaliq Urdu',
  'Jameel Noori Nastaleeq',
  'Amiri Naskh',
  'Noto Sans Arabic',
  'System',
];

const HARAKATS = [
  { label: 'Zabar', char: 'َ' },
  { label: 'Zer', char: 'ِ' },
  { label: 'Pesh', char: 'ُ' },
  { label: 'Tashdeed', char: 'ّ' },
  { label: 'Jazm', char: 'ْ' },
];

export const SelectionToolbar: React.FC<SelectionToolbarProps> = ({
  onHeadingSelect,
  onStyleSelect,
  onColorSelect,
  onFontSelect,
  onFontSizeSelect,
  onInsertDiacritic,
  onBlockquote,
  onPoetry,
  onDelete,
  onInsertLineBreak,
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);

  return (
    <View style={styles.container} testID="selection-toolbar">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="always"
      >
        <TouchableOpacity style={styles.actionBtn} onPress={() => onStyleSelect('bold')} accessibilityLabel="Bold">
          <Text style={styles.btnTextBold}>B</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onStyleSelect('italic')} accessibilityLabel="Italic">
          <Text style={styles.btnTextItalic}>I</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onStyleSelect('underline')} accessibilityLabel="Underline">
          <Text style={styles.btnTextUnderline}>U</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.actionBtn} onPress={() => setShowColorPicker(true)} accessibilityLabel="Color Picker">
          <Text style={styles.btnText}>🎨</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => setShowFontPicker(true)} accessibilityLabel="Font Picker">
          <Text style={styles.btnText}>Aa</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.actionBtn} onPress={() => onFontSizeSelect?.(1.1)} accessibilityLabel="Bigger Font Size" testID="btn-selection-font-bigger">
          <Text style={styles.btnTextBold}>A+ بڑا</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onFontSizeSelect?.(0.9)} accessibilityLabel="Smaller Font Size" testID="btn-selection-font-smaller">
          <Text style={styles.btnTextBold}>A- چھوٹا</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.actionBtn} onPress={() => onHeadingSelect('Title')} accessibilityLabel="Title">
          <Text style={styles.btnText}>عنوانِ کتاب</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onHeadingSelect('Subtitle')} accessibilityLabel="Subtitle">
          <Text style={styles.btnText}>ذیلی عنوان</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onHeadingSelect('H1')} accessibilityLabel="Heading 1">
          <Text style={styles.btnText}>H1</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onHeadingSelect('H2')} accessibilityLabel="Heading 2">
          <Text style={styles.btnText}>H2</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onHeadingSelect('H3')} accessibilityLabel="Heading 3">
          <Text style={styles.btnText}>H3</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onHeadingSelect('normal')} accessibilityLabel="Normal text">
          <Text style={styles.btnText}>عادی متن</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        {HARAKATS.map(h => (
          <TouchableOpacity key={h.label} style={styles.actionBtn} onPress={() => onInsertDiacritic?.(h.char)} accessibilityLabel={h.label}>
            <Text style={styles.btnText}>◌{h.char}</Text>
          </TouchableOpacity>
        ))}

        <View style={styles.divider} />

        {onPoetry && (
          <TouchableOpacity style={styles.actionBtn} onPress={onPoetry} accessibilityLabel="Poetry">
            <Text style={styles.btnText}>؏ شعر</Text>
          </TouchableOpacity>
        )}
        {onBlockquote && (
          <TouchableOpacity style={styles.actionBtn} onPress={onBlockquote} accessibilityLabel="Blockquote">
            <Text style={styles.btnText}>” اقتباس</Text>
          </TouchableOpacity>
        )}

        <View style={styles.divider} />

        {onInsertLineBreak && (
          <TouchableOpacity style={[styles.actionBtn, styles.lineBreakBtn]} onPress={onInsertLineBreak} testID="btn-selection-line-break">
            <Text style={styles.lineBreakText}>↵ سطر کٹ</Text>
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={onDelete}>
            <Text style={styles.deleteText}>🗑️ حذف</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Color Picker Modal */}
      <Modal visible={showColorPicker} transparent animationType="fade" onRequestClose={() => setShowColorPicker(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowColorPicker(false)}>
          <View style={styles.modalContent}>
            {COLORS.map(c => (
              <TouchableOpacity key={c.label} style={[styles.colorItem, { backgroundColor: c.hex }]} onPress={() => { onColorSelect?.(c.hex); setShowColorPicker(false); }}>
                <Text style={{color: '#fff'}}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Font Picker Modal */}
      <Modal visible={showFontPicker} transparent animationType="fade" onRequestClose={() => setShowFontPicker(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowFontPicker(false)}>
          <View style={styles.modalContent}>
            {FONTS.map(f => (
              <TouchableOpacity key={f} style={styles.fontItem} onPress={() => { onFontSelect?.(f); setShowFontPicker(false); }}>
                <Text>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
  scrollContent: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionBtn: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6, backgroundColor: '#2D3A32', justifyContent: 'center', alignItems: 'center' },
  divider: { width: 1, height: 18, backgroundColor: '#4A5B50', marginHorizontal: 3 },
  btnText: { color: '#F4F7F4', fontSize: 12, fontWeight: '600' },
  btnTextBold: { color: '#F4F7F4', fontSize: 13, fontWeight: 'bold' },
  btnTextItalic: { color: '#F4F7F4', fontSize: 13, fontStyle: 'italic' },
  btnTextUnderline: { color: '#F4F7F4', fontSize: 13, textDecorationLine: 'underline' },
  lineBreakBtn: { backgroundColor: '#163E2B', borderColor: '#3D5A47', borderWidth: 1 },
  lineBreakText: { color: '#A7F3D0', fontSize: 12, fontWeight: 'bold' },
  deleteBtn: { backgroundColor: '#7F1D1D' },
  deleteText: { color: '#FECACA', fontSize: 12, fontWeight: 'bold' },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 10, borderRadius: 8, minWidth: 200 },
  colorItem: { padding: 10, borderRadius: 4, marginVertical: 4, alignItems: 'center' },
  fontItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
});
