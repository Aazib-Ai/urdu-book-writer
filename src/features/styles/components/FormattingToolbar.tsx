import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Switch,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { ParagraphStyle, CharacterStyle } from '../../../domain/styles';

export interface FormattingToolbarProps {
  currentParagraphStyle?: ParagraphStyle & { type?: string };
  currentCharacterStyle?: CharacterStyle & {
    strikethrough?: boolean;
    highlight?: boolean;
    textColor?: string;
    fontSizeMultiplier?: number;
  };
  onParagraphStyleChange: (updates: Partial<ParagraphStyle & { type?: string }>) => void;
  onCharacterStyleChange: (
    updates: Partial<
      CharacterStyle & { strikethrough?: boolean; highlight?: boolean; textColor?: string; fontSizeMultiplier?: number; }
    >,
  ) => void;
  onInsertList?: (type: 'bullet' | 'number' | 'check') => void;
  onInsertFootnote?: () => void;
  onInsertPageBreak?: () => void;
  onInsertLineBreak?: () => void;
  onInsertOrnament?: () => void;
  onToggleHarakat?: () => void;
  isHarakatOpen?: boolean;
  onOpenAutoWritingModal?: () => void;
  onOpenDiacriticsModal?: () => void;
  hasSelection?: boolean;
  selectedText?: string;
  onPromoteToChapter?: () => void;
  onDeleteSelection?: () => void;
  onColorSelect?: (color: string) => void;
  onBlockquote?: () => void;
  onHighlight?: () => void;
}

const PARAGRAPH_STYLES = [
  { id: 'title', label: 'عنوان اول (H1)' },
  { id: 'subtitle', label: 'ذیلی عنوان (H2)' },
  { id: 'heading', label: 'تیسرا عنوان (H3)' },
  { id: 'body', label: 'عام متن' },
  { id: 'poetry', label: 'شعر / بیت' },
  { id: 'blockquote', label: 'اقتباس' },
];

const TEXT_COLORS = [
  { label: 'سیاہ', color: '#18221E', name: 'black' },
  { label: 'سبز', color: '#163E2B', name: 'green' },
  { label: 'سنہری', color: '#B45309', name: 'gold' },
  { label: 'سرخ', color: '#DC2626', name: 'red' },
  { label: 'نیلا', color: '#2563EB', name: 'blue' },
];

export const FormattingToolbar = ({
  currentParagraphStyle,
  currentCharacterStyle,
  onParagraphStyleChange,
  onCharacterStyleChange,
  onInsertList,
  onInsertFootnote,
  onInsertPageBreak,
  onInsertLineBreak,
  onInsertOrnament,
  onToggleHarakat,
  isHarakatOpen,
  onOpenAutoWritingModal,
  onOpenDiacriticsModal,
  hasSelection,
  selectedText,
  onPromoteToChapter,
  onDeleteSelection,
  onColorSelect,
  onBlockquote,
  onHighlight,
}: FormattingToolbarProps) => {
  const { t } = useTranslation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const isBold = currentCharacterStyle?.fontWeight === 'bold';
  const isItalic = currentCharacterStyle?.fontStyle === 'italic';
  const isUnderline = currentCharacterStyle?.underline === true;
  const isStrikethrough = currentCharacterStyle?.strikethrough === true;
  const isHighlight = currentCharacterStyle?.highlight === true;

  const alignment = currentParagraphStyle?.alignment || 'right';
  const direction = currentParagraphStyle?.direction || 'rtl';
  const currentType = currentParagraphStyle?.type || 'body';

  const currentStyleLabel =
    PARAGRAPH_STYLES.find((s) => s.id === currentType)?.label?.split(' ')[0] || 'متن';

  const handleColorSelect = (c: (typeof TEXT_COLORS)[0]) => {
    if (onColorSelect) {
      onColorSelect(c.color);
    }
    onCharacterStyleChange({ textColor: c.color });
  };

  const handleHighlightToggle = () => {
    if (onHighlight) {
      onHighlight();
    } else {
      onCharacterStyleChange({ highlight: !isHighlight });
    }
  };

  const handleBlockquotePress = () => {
    if (onBlockquote) {
      onBlockquote();
    } else {
      onParagraphStyleChange({ type: currentType === 'blockquote' ? 'body' : 'blockquote' });
    }
  };

  const handleHarakatPress = () => {
    if (onToggleHarakat) {
      onToggleHarakat();
    } else if (onOpenDiacriticsModal) {
      onOpenDiacriticsModal();
    }
  };

  const showSelectionActions = Boolean(
    hasSelection ||
      (selectedText && selectedText.length > 0) ||
      onPromoteToChapter ||
      onDeleteSelection,
  );

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.compactRow}
        keyboardShouldPersistTaps="always"
      >
        <TouchableOpacity
          style={styles.pillBtn}
          onPress={() => setIsDrawerOpen(true)}
          accessibilityLabel="Paragraph style selector"
        >
          <Text style={styles.pillText}>{currentStyleLabel} ▾</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconBtn, isBold && styles.iconBtnActive]}
          onPress={() => onCharacterStyleChange({ fontWeight: isBold ? 'normal' : 'bold' })}
          accessibilityLabel="Bold"
        >
          <Text style={[styles.iconBtnText, isBold && styles.iconBtnTextActive]}>B</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconBtn, isItalic && styles.iconBtnActive]}
          onPress={() => onCharacterStyleChange({ fontStyle: isItalic ? 'normal' : 'italic' })}
          accessibilityLabel="Italic"
        >
          <Text style={[styles.iconBtnText, isItalic && styles.iconBtnTextActive]}>I</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconBtn, isUnderline && styles.iconBtnActive]}
          onPress={() => onCharacterStyleChange({ underline: !isUnderline })}
          accessibilityLabel="Underline"
        >
          <Text style={[styles.iconBtnText, isUnderline && styles.iconBtnTextActive]}>U</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setShowColorPicker(!showColorPicker)}
          accessibilityLabel="Text Color"
        >
          <View style={[styles.primaryColorDot, { backgroundColor: currentCharacterStyle?.textColor || '#18221E' }]} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.alignBtn, alignment === 'center' && styles.iconBtnActive]}
          onPress={() =>
            onParagraphStyleChange({ alignment: alignment === 'center' ? 'right' : 'center' })
          }
          accessibilityLabel="Center align"
        >
          <Text style={[styles.alignBtnText, alignment === 'center' && styles.iconBtnTextActive]}>
            ⫸ وسط
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.harakatToggleBtn, isHarakatOpen && styles.iconBtnActiveHarakat]}
          onPress={handleHarakatPress}
          accessibilityLabel="Harakat and symbols"
        >
          <Text
            style={[
              styles.harakatToggleBtnText,
              isHarakatOpen && styles.iconBtnTextActiveHarakat,
            ]}
          >
            ◌َ
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerTriggerBtn}
          onPress={() => setIsDrawerOpen(true)}
          accessibilityLabel="More formatting options"
        >
          <Text style={styles.drawerTriggerText}>⋯</Text>
        </TouchableOpacity>
      </ScrollView>

      {showColorPicker && (
        <View style={styles.inlineColorPicker}>
          {TEXT_COLORS.map((c) => (
            <TouchableOpacity
              key={c.color}
              style={[
                styles.colorCircle,
                { backgroundColor: c.color },
                currentCharacterStyle?.textColor === c.color && styles.colorCircleActive,
              ]}
              onPress={() => {
                handleColorSelect(c);
                setTimeout(() => setShowColorPicker(false), 600);
              }}
              accessibilityLabel={`Select color ${c.label}`}
            />
          ))}
        </View>
      )}

      <Modal
        visible={isDrawerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsDrawerOpen(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsDrawerOpen(false)}>
          <Pressable style={styles.drawerContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>{t('formatting.title', 'فارمیٹنگ کی ترتیبات')}</Text>
              <TouchableOpacity onPress={() => setIsDrawerOpen(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.drawerScroll}
              contentContainerStyle={styles.drawerScrollContent}
            >
              {showSelectionActions && (
                <>
                  <Text style={styles.sectionTitle}>
                    {t('formatting.selectionActions', 'منتخب متن پر کارروائی')}
                  </Text>
                  <View style={styles.buttonGroup}>
                    {onPromoteToChapter && (
                      <Button
                        label="📑 فصل بنائیں (Promote)"
                        variant="primary"
                        onPress={() => {
                          onPromoteToChapter();
                          setIsDrawerOpen(false);
                        }}
                      />
                    )}
                    {onDeleteSelection && (
                      <Button
                        label="حذف منتخب (Delete)"
                        variant="secondary"
                        onPress={() => {
                          onDeleteSelection();
                          setIsDrawerOpen(false);
                        }}
                      />
                    )}
                  </View>
                </>
              )}

              <Text style={styles.sectionTitle}>
                {t('formatting.paragraphStyle', 'پیراگراف کی نوعیت')}
              </Text>
              <View style={styles.chipsContainer}>
                {PARAGRAPH_STYLES.map((style) => (
                  <TouchableOpacity
                    key={style.id}
                    style={[styles.chipBtn, currentType === style.id && styles.chipBtnActive]}
                    onPress={() => {
                      if (style.id === 'blockquote' && onBlockquote) {
                        onBlockquote();
                      } else {
                        onParagraphStyleChange({ type: style.id });
                      }
                    }}
                  >
                    <Text
                      style={[styles.chipText, currentType === style.id && styles.chipTextActive]}
                    >
                      {style.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>{t('formatting.textColor', 'تحریر کا رنگ')}</Text>
              <View style={styles.colorRow}>
                {TEXT_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c.color}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: c.color },
                      currentCharacterStyle?.textColor === c.color && styles.colorCircleActive,
                    ]}
                    onPress={() => handleColorSelect(c)}
                  />
                ))}
              </View>

              <Text style={styles.sectionTitle}>
                {t('formatting.inlineStyles', 'ان لائن اسٹائلز')}
              </Text>
              <View style={styles.buttonGroup}>
                <Button
                  label="A+ (بڑا)"
                  variant="secondary"
                  onPress={() => onCharacterStyleChange({ fontSizeMultiplier: 1.1 })}
                />
                <Button
                  label="A- (چھوٹا)"
                  variant="secondary"
                  onPress={() => onCharacterStyleChange({ fontSizeMultiplier: 0.9 })}
                />
                <Button
                  label="جلی (B)"
                  variant={isBold ? 'primary' : 'secondary'}
                  onPress={() => onCharacterStyleChange({ fontWeight: isBold ? 'normal' : 'bold' })}
                />
                <Button
                  label="ترچھا (I)"
                  variant={isItalic ? 'primary' : 'secondary'}
                  onPress={() =>
                    onCharacterStyleChange({ fontStyle: isItalic ? 'normal' : 'italic' })
                  }
                />
                <Button
                  label="خط کشیدہ (U)"
                  variant={isUnderline ? 'primary' : 'secondary'}
                  onPress={() => onCharacterStyleChange({ underline: !isUnderline })}
                />
                <Button
                  label="خط تنسیخ (S)"
                  variant={isStrikethrough ? 'primary' : 'secondary'}
                  onPress={() => onCharacterStyleChange({ strikethrough: !isStrikethrough })}
                />
                <Button
                  label="نمایاں (Hl)"
                  variant={isHighlight ? 'primary' : 'secondary'}
                  onPress={handleHighlightToggle}
                />
              </View>

              <Text style={styles.sectionTitle}>{t('formatting.lists', 'فہرستیں')}</Text>
              <View style={styles.buttonGroup}>
                <Button
                  label="نقطہ وار (•)"
                  variant="secondary"
                  onPress={() => onInsertList?.('bullet')}
                />
                <Button
                  label="عددی (۱، ۲)"
                  variant="secondary"
                  onPress={() => onInsertList?.('number')}
                />
                <Button
                  label="چیک باکس (✓)"
                  variant="secondary"
                  onPress={() => onInsertList?.('check')}
                />
              </View>

              <Text style={styles.sectionTitle}>{t('formatting.alignment', 'سیدھ (Alignment)')}</Text>
              <View style={styles.buttonGroup}>
                <Button
                  label="دائیں (R)"
                  variant={alignment === 'right' ? 'primary' : 'secondary'}
                  onPress={() => onParagraphStyleChange({ alignment: 'right' })}
                />
                <Button
                  label="وسط (C)"
                  variant={alignment === 'center' ? 'primary' : 'secondary'}
                  onPress={() => onParagraphStyleChange({ alignment: 'center' })}
                />
                <Button
                  label="برابر (J)"
                  variant={alignment === 'justified' ? 'primary' : 'secondary'}
                  onPress={() => onParagraphStyleChange({ alignment: 'justified' })}
                />
                <Button
                  label="بائیں (L)"
                  variant={alignment === 'left' ? 'primary' : 'secondary'}
                  onPress={() => onParagraphStyleChange({ alignment: 'left' })}
                />
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>{t('formatting.direction', 'تحریر کی سمت')}</Text>
                <View style={styles.buttonGroup}>
                  <Button
                    label="دائیں سے بائیں (RTL)"
                    variant={direction === 'rtl' ? 'primary' : 'secondary'}
                    onPress={() => onParagraphStyleChange({ direction: 'rtl' })}
                  />
                  <Button
                    label="بائیں سے دائیں (LTR)"
                    variant={direction === 'ltr' ? 'primary' : 'secondary'}
                    onPress={() => onParagraphStyleChange({ direction: 'ltr' })}
                  />
                </View>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>
                  {t('formatting.keepWithNext', 'اگلے پیراگراف سے جوڑے رکھیں')}
                </Text>
                <Switch
                  value={currentParagraphStyle?.keepWithNext || false}
                  onValueChange={(val) => onParagraphStyleChange({ keepWithNext: val })}
                  thumbColor={tokens.colors.light.primary}
                />
              </View>

              <Text style={styles.sectionTitle}>{t('formatting.insert', 'اضافہ کریں')}</Text>
              <View style={styles.buttonGroup}>
                <Button
                  label="حاشیہ / حوالہ [۱]"
                  variant="secondary"
                  onPress={() => {
                    onInsertFootnote?.();
                    setIsDrawerOpen(false);
                  }}
                />
                <Button
                  label="محراب و علامت ❦"
                  variant="secondary"
                  onPress={() => {
                    onInsertOrnament?.();
                    setIsDrawerOpen(false);
                  }}
                />
                <Button
                  label="صفحہ توڑ (Page Break)"
                  variant="secondary"
                  onPress={() => {
                    onInsertPageBreak?.();
                    setIsDrawerOpen(false);
                  }}
                />
                {onOpenAutoWritingModal && (
                  <Button
                    label="🤖 خودکار تحریر"
                    variant="secondary"
                    onPress={() => {
                      onOpenAutoWritingModal();
                      setIsDrawerOpen(false);
                    }}
                  />
                )}
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DCE5D7',
    zIndex: 100,
    elevation: 10,
  },
  inlineColorPicker: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
    backgroundColor: '#F3F7EF',
    borderTopWidth: 1,
    borderTopColor: '#DCE5D7',
  },
  primaryColorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  compactRow: {
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
    height: 42,
  },
  pillBtn: {
    paddingHorizontal: 10,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  pillText: {
    fontSize: 13,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  iconBtn: {
    minWidth: 32,
    height: 30,
    paddingHorizontal: 6,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  iconBtnActive: {
    backgroundColor: '#CDE66B',
    borderColor: '#163E2B',
  },
  iconBtnActiveHarakat: {
    backgroundColor: '#163E2B',
    borderColor: '#163E2B',
  },
  iconBtnText: {
    fontSize: 13,
    color: '#18221E',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  iconBtnTextActive: {
    color: '#163E2B',
    fontWeight: 'bold',
  },
  iconBtnTextActiveHarakat: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  colorChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    paddingHorizontal: 7,
    borderRadius: 6,
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
    gap: 4,
  },
  colorChipBtnActive: {
    backgroundColor: '#CDE66B',
    borderColor: '#163E2B',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  colorChipText: {
    fontSize: 12,
    color: '#18221E',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  colorChipTextActive: {
    color: '#163E2B',
    fontWeight: 'bold',
  },
  harakatToggleBtn: {
    height: 30,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  harakatToggleBtnText: {
    fontSize: 12,
    color: '#163E2B',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  alignBtn: {
    paddingHorizontal: 8,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  alignBtnText: {
    fontSize: 11,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  actionBtn: {
    height: 30,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  actionBtnText: {
    fontSize: 12,
    color: '#163E2B',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  deleteBtnText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  drawerTriggerBtn: {
    paddingHorizontal: 8,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EDF1E8',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  drawerTriggerText: {
    fontSize: 12,
    color: '#163E2B',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  drawerContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  drawerHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  drawerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  closeBtn: {
    padding: 6,
  },
  closeBtnText: {
    fontSize: 16,
    color: '#5D6D65',
  },
  drawerScroll: {
    padding: 16,
  },
  drawerScrollContent: {
    paddingBottom: 40,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#163E2B',
    marginTop: 6,
    marginBottom: 4,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
  },
  chipsContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  chipBtnActive: {
    backgroundColor: '#CDE66B',
    borderColor: '#163E2B',
  },
  chipText: {
    fontSize: 14,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  chipTextActive: {
    color: '#163E2B',
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleActive: {
    borderColor: '#163E2B',
    transform: [{ scale: 1.15 }],
  },
  buttonGroup: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
