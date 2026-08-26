import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ContentDocument, ContentBlock } from '../../../domain/content';
import { tokens } from '../../../design-system/tokens';
import { toUrduDigits } from '../../../utils/numerals';

interface PageVisualizationViewProps {
  document: ContentDocument;
  chapterTitle?: string;
  onUpdateBlock: (blockId: string, newText: string) => void;
  onInsertFatwaTemplate?: () => void;
}

export const PageVisualizationView: React.FC<PageVisualizationViewProps> = ({
  document,
  chapterTitle = 'عنوان',
  onUpdateBlock,
  onInsertFatwaTemplate,
}) => {
  const [headingSize, setHeadingSize] = useState(24);
  const [headingMargin, setHeadingMargin] = useState<number>(16);
  const [lineHeight, setLineHeight] = useState(1.8);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);

  const PAGE_HEIGHT = 800; // Mock printable height

  const estimatedHeight = useMemo(() => {
    let height = 0;
    document.blocks.forEach((block: ContentBlock) => {
      if (block.type === 'PageBreak') {
        height += 20;
        return;
      }
      const text = (block as any).textRun?.text || '';
      const chars = text.length;
      // Rough estimation
      const isTitle =
        (block as any).paragraphStyleId === 'title' ||
        (block as any).paragraphStyleId === 'heading';
      if (isTitle) {
        height += headingSize * 1.5 + headingMargin * 2;
      } else {
        height += Math.ceil(chars / 40) * 16 * lineHeight + 16;
      }
    });
    return height;
  }, [document, headingSize, headingMargin, lineHeight]);

  const fillPercentage = Math.round((estimatedHeight / PAGE_HEIGHT) * 100);
  const isOverflow = fillPercentage > 100;

  const handleAutoFit = () => {
    setHeadingSize(20);
    setHeadingMargin(8);
    setLineHeight(1.5);
  };

  const renderBlock = (block: ContentBlock) => {
    if (block.type === 'PageBreak') {
      return <View key={block.id} style={styles.pageBreak} />;
    }

    const text = (block as any).textRun?.text || '';
    const styleId = (block as any).paragraphStyleId;
    const isEditing = editingBlockId === block.id;

    let blockStyle: any = {
      fontFamily: 'Noto Nastaliq Urdu',
      textAlign: 'right',
      color: tokens.colors.light.text,
      lineHeight: 16 * lineHeight,
      fontSize: 16,
      marginBottom: text.trim() === '' ? 0 : 16,
    };

    if (styleId === 'title' || text.includes('الجواب حامداً ومصلياً')) {
      blockStyle = {
        ...blockStyle,
        fontSize: headingSize,
        textAlign: 'center',
        color: '#CC0000',
        marginVertical: headingMargin,
        lineHeight: headingSize * 1.5,
      };
    } else if (styleId === 'heading' || text.includes('استفتاء')) {
      blockStyle = {
        ...blockStyle,
        fontSize: headingSize * 0.8,
        textAlign: 'center',
        marginVertical: headingMargin * 0.8,
        fontWeight: 'bold',
      };
    } else if (text.includes('مستفتی')) {
      blockStyle = {
        ...blockStyle,
        textAlign: 'left',
        opacity: 0.8,
      };
    }

    if (isEditing) {
      return (
        <TextInput
          key={block.id}
          style={[blockStyle, styles.editingInput]}
          value={text}
          onChangeText={(val) => onUpdateBlock(block.id, val)}
          onBlur={() => setEditingBlockId(null)}
          multiline
          autoFocus
        />
      );
    }

    return (
      <TouchableOpacity
        key={block.id}
        onPress={() => setEditingBlockId(block.id)}
        activeOpacity={0.7}
      >
        <Text style={blockStyle}>{text}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Controls */}
      <View style={styles.controlsBar}>
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>عنوان</Text>
          <TouchableOpacity style={styles.btn} onPress={() => setHeadingSize((s) => s - 2)}>
            <Text>-</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => setHeadingSize((s) => s + 2)}>
            <Text>+</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>فاصلہ</Text>
          <TouchableOpacity style={styles.btn} onPress={() => setHeadingMargin(8)}>
            <Text style={styles.btnText}>کم</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => setHeadingMargin(16)}>
            <Text style={styles.btnText}>درمیانہ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => setHeadingMargin(24)}>
            <Text style={styles.btnText}>کشادہ</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>سطر</Text>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => setLineHeight((l) => Math.max(1, l - 0.1))}
          >
            <Text>-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => setLineHeight((l) => Math.min(3, l + 0.1))}
          >
            <Text>+</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.autoFitBtn} onPress={handleAutoFit}>
          <Text style={styles.autoFitText}>خودکار فٹ کریں</Text>
        </TouchableOpacity>
        {onInsertFatwaTemplate && (
          <TouchableOpacity
            style={[styles.autoFitBtn, { backgroundColor: '#15803D' }]}
            onPress={onInsertFatwaTemplate}
          >
            <Text style={styles.autoFitText}>فوری فتویٰ فارمیٹ</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Indicator */}
      <View
        style={[styles.indicator, isOverflow ? styles.indicatorOverflow : styles.indicatorNormal]}
      >
        <Text style={styles.indicatorText}>
          {isOverflow
            ? `صفحہ اوور فلو (${toUrduDigits(fillPercentage)}٪)`
            : `صفحہ ۱: ${toUrduDigits(fillPercentage)}٪ پُر (مناسب)`}
        </Text>
      </View>

      {/* Page Sheet */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.pageSheet}>
          <View style={styles.pageHeader}>
            <Text style={styles.pageNumber}>{toUrduDigits(2)}</Text>
            <Text style={styles.chapterTitle}>{chapterTitle}</Text>
          </View>
          <View style={styles.pageContent}>{document.blocks.map(renderBlock)}</View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E5E7EB' },
  controlsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    backgroundColor: tokens.colors.light.surface,
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  controlGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: tokens.colors.light.surfaceVariant,
    padding: 4,
    borderRadius: 8,
  },
  controlLabel: { fontSize: 12, fontFamily: 'Noto Nastaliq Urdu', marginHorizontal: 4 },
  btn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 4,
  },
  btnText: { fontSize: 10, fontFamily: 'Noto Nastaliq Urdu' },
  autoFitBtn: {
    backgroundColor: tokens.colors.light.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  autoFitText: { color: 'white', fontFamily: 'Noto Nastaliq Urdu', fontSize: 12 },
  indicator: { padding: 8, alignItems: 'center' },
  indicatorNormal: { backgroundColor: '#D1FAE5' },
  indicatorOverflow: { backgroundColor: '#FEE2E2' },
  indicatorText: { fontFamily: 'Noto Nastaliq Urdu', fontSize: 12, color: '#111827' },
  scrollContent: { padding: 16, alignItems: 'center', paddingBottom: 100 },
  pageSheet: {
    width: '100%',
    maxWidth: 600,
    minHeight: 700,
    backgroundColor: '#FDFBF7',
    padding: 24,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: '#CCC',
    paddingBottom: 8,
    marginBottom: 16,
  },
  pageNumber: {
    fontFamily: 'Noto Nastaliq Urdu',
    fontSize: 14,
    alignSelf: 'center',
    color: tokens.colors.light.text,
  },
  chapterTitle: {
    fontFamily: 'Noto Nastaliq Urdu',
    fontSize: 14,
    opacity: 0.7,
    color: tokens.colors.light.text,
  },
  pageContent: { width: '100%' },
  pageBreak: { height: 1, backgroundColor: '#CCC', marginVertical: 16 },
  editingInput: { backgroundColor: '#FEF3C7', borderRadius: 4, padding: 4 },
});
