import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { tokens } from '../../../design-system/tokens';
import { AutoWritingService, ScholarlyTemplate } from '../services/autowriting-service';
import { DiacriticsService } from '../services/diacritics-service';

export interface AutoWritingModalProps {
  visible: boolean;
  onClose: () => void;
  selectedText: string;
  fullContextText: string;
  onInsertText: (text: string, replaceSelection?: boolean) => void;
}

type TabType = 'continuations' | 'formal_polish' | 'templates' | 'auto_tashkeel';

interface TabItem {
  key: TabType;
  labelUrdu: string;
  labelEn: string;
  testID: string;
}

const TABS: TabItem[] = [
  {
    key: 'continuations',
    labelUrdu: 'فوری تکمیل',
    labelEn: 'Continuations',
    testID: 'tab-continuations',
  },
  {
    key: 'formal_polish',
    labelUrdu: 'فصیح اردو',
    labelEn: 'Formal Polish',
    testID: 'tab-formal-polish',
  },
  {
    key: 'templates',
    labelUrdu: 'کتابی سانچے',
    labelEn: 'Scholarly Templates',
    testID: 'tab-templates',
  },
  {
    key: 'auto_tashkeel',
    labelUrdu: 'خودکار اعراب',
    labelEn: 'Auto-Tashkeel',
    testID: 'tab-auto-tashkeel',
  },
];

const DEFAULT_CONTINUATIONS = [
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
  'نَحْمَدُهُ وَنُصَلِّي عَلَىٰ رَسُولِهِ الْكَرِيمِ',
  'أَمَّا بَعْدُ!',
  'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
  'رَضِيَ اللَّهُ عَنْهُ',
  'وَآخِرُ دَعْوَانَا أَنِ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
  'والسلام علیکم ورحمۃ اللہ وبرکاتہ',
];

export const AutoWritingModal: React.FC<AutoWritingModalProps> = ({
  visible,
  onClose,
  selectedText = '',
  fullContextText = '',
  onInsertText,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('continuations');

  // Tab 2: Formal Polish State
  const [polishInput, setPolishInput] = useState<string>('');
  const [polishedOutput, setPolishedOutput] = useState<string>('');

  // Tab 4: Tashkeel State
  const [tashkeelInput, setTashkeelInput] = useState<string>('');
  const [tashkeelOutput, setTashkeelOutput] = useState<string>('');

  // Reset or initialize state when modal becomes visible or inputs change
  useEffect(() => {
    if (visible) {
      const initialText = selectedText || '';
      setPolishInput(initialText);
      const elevated = initialText ? AutoWritingService.elevateToFormalUrdu(initialText) : '';
      setPolishedOutput(elevated);

      setTashkeelInput(initialText);
      const vocalized = initialText ? DiacriticsService.autoVocalize(initialText) : '';
      setTashkeelOutput(vocalized);
    }
  }, [visible, selectedText]);

  // Tab 1: Continuations
  const contextContinuations = useMemo(() => {
    const textToAnalyze = selectedText || fullContextText || '';
    const results = AutoWritingService.getContinuations(textToAnalyze);
    if (results && results.length > 0) {
      return results;
    }
    return [];
  }, [selectedText, fullContextText]);

  // Tab 3: Templates
  const templates: ScholarlyTemplate[] = useMemo(() => {
    return AutoWritingService.getScholarlyTemplates();
  }, []);

  const handleSelectContinuation = (continuation: string) => {
    onInsertText(continuation, false);
    onClose();
  };

  const handleElevateText = () => {
    const result = AutoWritingService.elevateToFormalUrdu(polishInput);
    setPolishedOutput(result);
  };

  const handleInsertPolished = () => {
    const textToInsert = polishedOutput || polishInput;
    if (textToInsert) {
      onInsertText(textToInsert, Boolean(selectedText));
      onClose();
    }
  };

  const handleSelectTemplate = (template: ScholarlyTemplate) => {
    onInsertText(template.content, false);
    onClose();
  };

  const handleVocalizeText = () => {
    const result = DiacriticsService.autoVocalize(tashkeelInput);
    setTashkeelOutput(result);
  };

  const handleInsertTashkeel = () => {
    const textToInsert = tashkeelOutput || tashkeelInput;
    if (textToInsert) {
      onInsertText(textToInsert, Boolean(selectedText));
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
      testID="auto-writing-modal"
      accessibilityLabel="معاونِ تحریر و انشاء"
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.title} accessibilityRole="header">
                معاونِ تحریر و انشاء
              </Text>
              <Text style={styles.subtitle}>
                Auto-Writing Assistant
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="بند کریں"
              testID="auto-writing-close-button"
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Context Badge if text is selected */}
          {Boolean(selectedText) && (
            <View style={styles.selectionBadge} testID="selected-text-badge">
              <Text style={styles.selectionBadgeLabel}>منتخب متن:</Text>
              <Text style={styles.selectionBadgeText} numberOfLines={1} ellipsizeMode="tail">
                "{selectedText}"
              </Text>
            </View>
          )}

          {/* Tabs / Segmented Control */}
          <View style={styles.tabBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabScrollContent}
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[styles.tabButton, isActive && styles.tabButtonActive]}
                    onPress={() => setActiveTab(tab.key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={`${tab.labelUrdu} (${tab.labelEn})`}
                    testID={tab.testID}
                  >
                    <Text style={[styles.tabButtonUrdu, isActive && styles.tabButtonUrduActive]}>
                      {tab.labelUrdu}
                    </Text>
                    <Text style={[styles.tabButtonEn, isActive && styles.tabButtonEnActive]}>
                      {tab.labelEn}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Tab Content */}
          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={true}
          >
            {/* TAB 1: CONTINUATIONS */}
            {activeTab === 'continuations' && (
              <View style={styles.section} testID="continuations-section">
                <Text style={styles.sectionHeading}>
                  سیاق و سباق کے مطابق خودکار جملہ سازی
                </Text>
                <Text style={styles.sectionDescription}>
                  موجودہ تحریر کے تناظر میں درج ذیل جملوں یا القاب میں سے کسی ایک کا انتخاب کریں:
                </Text>

                {contextContinuations.length > 0 ? (
                  <View style={styles.itemsList}>
                    <Text style={styles.groupLabel}>تجویز کردہ تکمیلات (Matched Continuations):</Text>
                    {contextContinuations.map((item, index) => (
                      <TouchableOpacity
                        key={`matched-${index}`}
                        style={styles.suggestionCard}
                        onPress={() => handleSelectContinuation(item)}
                        accessibilityRole="button"
                        accessibilityLabel={`شامل کریں: ${item}`}
                        testID={`continuation-item-${index}`}
                      >
                        <Text style={styles.suggestionText}>{item}</Text>
                        <View style={styles.insertChip}>
                          <Text style={styles.insertChipText}>شامل کریں ↵</Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : (
                  <View style={styles.emptyContextBox}>
                    <Text style={styles.emptyContextText}>
                      تحریر کے آخری الفاظ کے لیے کوئی مخصوص تسلسل نہیں ملا۔ آپ درج ذیل کلماتِ خیر میں سے منتخب کر سکتے ہیں:
                    </Text>
                  </View>
                )}

                <View style={styles.itemsList}>
                  <Text style={styles.groupLabel}>عام اسلامی و ادبی کلمات (Common Islamic Phrases):</Text>
                  {DEFAULT_CONTINUATIONS.map((item, index) => (
                    <TouchableOpacity
                      key={`default-${index}`}
                      style={styles.suggestionCard}
                      onPress={() => handleSelectContinuation(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`شامل کریں: ${item}`}
                      testID={`default-continuation-item-${index}`}
                    >
                      <Text style={styles.suggestionText}>{item}</Text>
                      <View style={styles.insertChip}>
                        <Text style={styles.insertChipText}>شامل کریں ↵</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* TAB 2: FORMAL POLISH */}
            {activeTab === 'formal_polish' && (
              <View style={styles.section} testID="formal-polish-section">
                <Text style={styles.sectionHeading}>
                  فصیح و بلیغ ادبی و علمی انداز
                </Text>
                <Text style={styles.sectionDescription}>
                  عام بول چال یا غیر رسمی اردو جملوں کو روایتی و فصیح ادبی پیرائے میں تبدیل کریں:
                </Text>

                <View style={styles.card}>
                  <Text style={styles.fieldLabel}>اصل عبارت (Original Text):</Text>
                  <TextInput
                    style={styles.textInput}
                    value={polishInput}
                    onChangeText={(val) => {
                      setPolishInput(val);
                    }}
                    placeholder="یہاں عبارت درج کریں یا ایڈیٹر سے منتخب کریں..."
                    placeholderTextColor={tokens.colors.light.textSecondary}
                    multiline
                    testID="polish-input"
                  />

                  <TouchableOpacity
                    style={styles.secondaryActionButton}
                    onPress={handleElevateText}
                    accessibilityRole="button"
                    accessibilityLabel="فصیح بنائیں"
                    testID="elevate-button"
                  >
                    <Text style={styles.secondaryActionButtonText}>✨ فصیح بنائیں (Elevate to Formal)</Text>
                  </TouchableOpacity>
                </View>

                {Boolean(polishedOutput) && (
                  <View style={[styles.card, styles.highlightCard]}>
                    <Text style={styles.fieldLabel}>فصیح عبارت (Elevated Formal Version):</Text>
                    <TextInput
                      style={[styles.textInput, styles.polishedTextInput]}
                      value={polishedOutput}
                      onChangeText={setPolishedOutput}
                      multiline
                      testID="polished-text-preview"
                    />

                    <TouchableOpacity
                      style={styles.primaryActionButton}
                      onPress={handleInsertPolished}
                      accessibilityRole="button"
                      accessibilityLabel="ایڈیٹر میں داخل کریں"
                      testID="insert-formal-button"
                    >
                      <Text style={styles.primaryActionButtonText}>
                        {selectedText ? 'تبدیل و شامل کریں (Replace Selection)' : 'ایڈیٹر میں شامل کریں (Insert)'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* TAB 3: SCHOLARLY TEMPLATES */}
            {activeTab === 'templates' && (
              <View style={styles.section} testID="templates-section">
                <Text style={styles.sectionHeading}>
                  کتابی و تحقیقی سانچے (Scholarly Templates)
                </Text>
                <Text style={styles.sectionDescription}>
                  فقہی فتویٰ، قرآنی آیات، احادیث، دیباچہ اور اشعار کے لیے تیار شدہ معیاری سانچے:
                </Text>

                <View style={styles.templatesGrid}>
                  {templates.map((template) => (
                    <View
                      key={template.id}
                      style={styles.templateCard}
                      testID={`template-item-${template.id}`}
                    >
                      <View style={styles.templateHeader}>
                        <View style={styles.templateTag}>
                          <Text style={styles.templateTagText}>{template.category}</Text>
                        </View>
                        <Text style={styles.templateTitle}>{template.title}</Text>
                      </View>

                      <View style={styles.templateContentBox}>
                        <Text style={styles.templateContentText} numberOfLines={4}>
                          {template.content}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={styles.templateInsertButton}
                        onPress={() => handleSelectTemplate(template)}
                        accessibilityRole="button"
                        accessibilityLabel={`سانچہ شامل کریں: ${template.title}`}
                        testID={`insert-template-${template.id}`}
                      >
                        <Text style={styles.templateInsertButtonText}>سانچہ شامل کریں ↵</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* TAB 4: AUTO TASHKEEL */}
            {activeTab === 'auto_tashkeel' && (
              <View style={styles.section} testID="auto-tashkeel-section">
                <Text style={styles.sectionHeading}>
                  خودکار اعراب و تشکیل (Auto-Tashkeel)
                </Text>
                <Text style={styles.sectionDescription}>
                  عربی اور قرآنی عبارات پر خودکار اعراب (زبر، زیر، پیش، تشدید و جزم) لگائیں:
                </Text>

                <View style={styles.card}>
                  <Text style={styles.fieldLabel}>عربی / اردو عبارت درج کریں:</Text>
                  <TextInput
                    style={styles.textInput}
                    value={tashkeelInput}
                    onChangeText={setTashkeelInput}
                    placeholder="مثال: بسم الله الرحمن الرحيم، الحمد لله..."
                    placeholderTextColor={tokens.colors.light.textSecondary}
                    multiline
                    testID="tashkeel-input"
                  />

                  <TouchableOpacity
                    style={styles.secondaryActionButton}
                    onPress={handleVocalizeText}
                    accessibilityRole="button"
                    accessibilityLabel="خودکار اعراب لگائیں"
                    testID="vocalize-button"
                  >
                    <Text style={styles.secondaryActionButtonText}>◌َ خودکار اعراب لگائیں (Vocalize)</Text>
                  </TouchableOpacity>
                </View>

                {Boolean(tashkeelOutput) && (
                  <View style={[styles.card, styles.highlightCard]}>
                    <Text style={styles.fieldLabel}>اعراب شدہ عبارت (Vocalized Text):</Text>
                    <View style={styles.vocalizedPreviewBox}>
                      <Text style={styles.vocalizedPreviewText} testID="vocalized-text-preview">
                        {tashkeelOutput}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.primaryActionButton}
                      onPress={handleInsertTashkeel}
                      accessibilityRole="button"
                      accessibilityLabel="اعراب شدہ متن شامل کریں"
                      testID="insert-tashkeel-button"
                    >
                      <Text style={styles.primaryActionButtonText}>
                        {selectedText ? 'تبدیل و شامل کریں (Replace Selection)' : 'ایڈیٹر میں شامل کریں (Insert)'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[16],
  },
  container: {
    width: '100%',
    maxHeight: '92%',
    backgroundColor: tokens.colors.light.background, // #EDF1E8
    borderRadius: tokens.layout.radius.large,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tokens.colors.light.border, // #DCE5D7
    elevation: 8,
  },
  header: {
    flexDirection: 'row-reverse',
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    backgroundColor: tokens.colors.light.surface,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleContainer: {
    alignItems: 'flex-end',
  },
  title: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
    color: tokens.colors.light.primary, // #163E2B
    textAlign: 'right',
  },
  subtitle: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    textAlign: 'right',
  },
  closeButton: {
    minWidth: tokens.layout.touchTarget.min,
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.layout.radius.pill,
  },
  closeButtonText: {
    fontSize: 20,
    color: tokens.colors.light.textSecondary,
    fontWeight: 'bold',
  },
  selectionBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#E2EBDC',
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[8],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
    gap: tokens.spacing[8],
  },
  selectionBadgeLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  selectionBadgeText: {
    flex: 1,
    fontSize: 12,
    color: tokens.colors.light.text,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
  },
  tabBar: {
    backgroundColor: tokens.colors.light.surface,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
  },
  tabScrollContent: {
    flexDirection: 'row-reverse',
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: tokens.spacing[8],
    gap: tokens.spacing[8],
  },
  tabButton: {
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[8],
    borderRadius: tokens.layout.radius.medium,
    backgroundColor: tokens.colors.light.surfaceVariant,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.layout.touchTarget.min,
  },
  tabButtonActive: {
    backgroundColor: tokens.colors.light.primary, // #163E2B
    borderColor: tokens.colors.light.primary,
  },
  tabButtonUrdu: {
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
    color: tokens.colors.light.primary,
    textAlign: 'center',
  },
  tabButtonUrduActive: {
    color: tokens.colors.light.onPrimary, // #FFFFFF
  },
  tabButtonEn: {
    fontSize: 10,
    color: tokens.colors.light.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  tabButtonEnActive: {
    color: '#DCE5D7',
  },
  body: {
    flexGrow: 1,
  },
  bodyContent: {
    padding: tokens.spacing[16],
    gap: tokens.spacing[16],
  },
  section: {
    gap: tokens.spacing[12],
  },
  sectionHeading: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
    textAlign: 'right',
  },
  sectionDescription: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    color: tokens.colors.light.textSecondary,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
    lineHeight: 22,
  },
  groupLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: tokens.colors.light.textSecondary,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
    marginTop: tokens.spacing[4],
  },
  itemsList: {
    gap: tokens.spacing[8],
  },
  suggestionCard: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: tokens.spacing[12],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    minHeight: tokens.layout.touchTarget.min,
  },
  suggestionText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Noto Nastaliq Urdu',
    color: tokens.colors.light.text,
    textAlign: 'right',
    lineHeight: 28,
  },
  insertChip: {
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: 6,
    backgroundColor: tokens.colors.light.surfaceVariant,
    borderRadius: tokens.layout.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    marginRight: tokens.spacing[8],
  },
  insertChipText: {
    fontSize: 12,
    color: tokens.colors.light.primary,
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
  },
  emptyContextBox: {
    padding: tokens.spacing[12],
    backgroundColor: '#F3F7EF',
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  emptyContextText: {
    fontSize: 13,
    color: tokens.colors.light.textSecondary,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
    lineHeight: 22,
  },
  card: {
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    gap: tokens.spacing[8],
  },
  highlightCard: {
    backgroundColor: '#F7FAF5',
    borderColor: '#BDD4B7',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
  },
  textInput: {
    minHeight: 80,
    backgroundColor: tokens.colors.light.background,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: tokens.layout.radius.small,
    padding: tokens.spacing[12],
    fontSize: 15,
    fontFamily: 'Noto Nastaliq Urdu',
    color: tokens.colors.light.text,
    textAlign: 'right',
    textAlignVertical: 'top',
  },
  polishedTextInput: {
    backgroundColor: '#FFFFFF',
    borderColor: tokens.colors.light.primary,
  },
  secondaryActionButton: {
    paddingVertical: tokens.spacing[8],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.layout.radius.pill,
    backgroundColor: tokens.colors.light.surfaceVariant,
    borderWidth: 1,
    borderColor: tokens.colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.layout.touchTarget.min,
  },
  secondaryActionButtonText: {
    fontSize: 14,
    color: tokens.colors.light.primary,
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
  },
  primaryActionButton: {
    paddingVertical: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[20],
    borderRadius: tokens.layout.radius.pill,
    backgroundColor: tokens.colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.layout.touchTarget.min,
  },
  primaryActionButtonText: {
    fontSize: 14,
    color: tokens.colors.light.onPrimary,
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
  },
  templatesGrid: {
    gap: tokens.spacing[12],
  },
  templateCard: {
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    gap: tokens.spacing[8],
  },
  templateHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  templateTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
    color: tokens.colors.light.primary,
    textAlign: 'right',
  },
  templateTag: {
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: 4,
    backgroundColor: tokens.colors.light.surfaceVariant,
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  templateTagText: {
    fontSize: 10,
    color: tokens.colors.light.textSecondary,
    fontWeight: '600',
  },
  templateContentBox: {
    padding: tokens.spacing[12],
    backgroundColor: tokens.colors.light.background,
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  templateContentText: {
    fontSize: 13,
    fontFamily: 'Noto Nastaliq Urdu',
    color: tokens.colors.light.text,
    textAlign: 'right',
    lineHeight: 22,
  },
  templateInsertButton: {
    paddingVertical: tokens.spacing[8],
    paddingHorizontal: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surfaceVariant,
    borderRadius: tokens.layout.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    minHeight: 38,
  },
  templateInsertButtonText: {
    fontSize: 12,
    color: tokens.colors.light.primary,
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: 'bold',
  },
  vocalizedPreviewBox: {
    padding: tokens.spacing[16],
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vocalizedPreviewText: {
    fontSize: 24,
    fontFamily: 'Noto Nastaliq Urdu',
    color: tokens.colors.light.primary,
    textAlign: 'center',
    lineHeight: 44,
  },
});
