import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text, NativeSyntheticEvent, TextInputKeyPressEventData, ViewStyle, TextStyle } from 'react-native';
import { ContentBlock } from '../../../domain/content';

interface BlockEditorItemProps {
  block: ContentBlock;
  isActive: boolean;
  fontFamily: string;
  baseFontSize: number;
  lineSpacing: number;
  onChangeText: (blockId: string, newText: string) => void;
  onFocus: (blockId: string) => void;
  onSelectionChange: (blockId: string, selection: { start: number; end: number }) => void;
  onSubmitEditing: (blockId: string) => void;  // Enter key → split block
  onBackspaceAtStart: (blockId: string) => void;  // Backspace at pos 0 → merge
  onRef: (blockId: string, ref: TextInput | null) => void;
}

// Renders a single content block as an editable field or read-only placeholder
export const BlockEditorItem = React.memo((props: BlockEditorItemProps) => {
  const {
    block,
    isActive,
    fontFamily,
    baseFontSize,
    lineSpacing,
    onChangeText,
    onFocus,
    onSelectionChange,
    onSubmitEditing,
    onBackspaceAtStart,
    onRef,
  } = props;

  const [selection, setSelection] = useState({ start: 0, end: 0 });

  // Handle backspace when cursor is at the beginning of the block
  const handleKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (e.nativeEvent.key === 'Backspace' && selection.start === 0 && selection.end === 0) {
      onBackspaceAtStart(block.id);
    }
  };

  const handleSelectionChange = (e: any) => {
    const sel = e.nativeEvent.selection;
    setSelection(sel);
    onSelectionChange(block.id, sel);
  };

  const handleTextChange = (text: string) => {
    // Intercept newline to trigger block splitting at the cursor position
    const currentText = 'textRun' in block ? block.textRun.text : '';
    if (text.length > currentText.length && text.includes('\n')) {
      // Find the newline that was just inserted (use current selection as hint)
      const insertPos = selection.start;
      const before = currentText.substring(0, insertPos);
      onChangeText(block.id, before);
      onSubmitEditing(block.id);
    } else {
      onChangeText(block.id, text.replace(/\n/g, ''));
    }
  };

  if (block.type === 'PageBreak') {
    return (
      <View style={styles.pageBreakContainer} accessibilityLabel="صفحہ توڑ" accessible>
        <View style={styles.pageBreakLine} />
        <Text style={[styles.pageBreakText, { fontFamily }]}>صفحہ توڑ</Text>
        <View style={styles.pageBreakLine} />
      </View>
    );
  }

  if (block.type === 'Image' || block.type === 'TocPlaceholder' || block.type === 'FootnoteDefinition') {
    return (
      <View style={styles.placeholderContainer} accessibilityLabel={`Placeholder for ${block.type}`} accessible>
        <Text style={[styles.placeholderText, { fontFamily }]}>[{block.type}]</Text>
      </View>
    );
  }

  // Determine styling based on block type and style id
  let containerStyle: ViewStyle = {};
  let textStyle: TextStyle = { fontFamily, lineHeight: baseFontSize * lineSpacing };

  if (block.type === 'Heading' || ('paragraphStyleId' in block && ['title', 'subtitle', 'heading'].includes(block.paragraphStyleId || ''))) {
    const level = block.type === 'Heading' ? block.level : (block.paragraphStyleId === 'title' ? 1 : block.paragraphStyleId === 'subtitle' ? 2 : 3);
    
    if (level === 1) {
      textStyle.fontSize = baseFontSize * 1.4;
      textStyle.fontWeight = 'bold';
      textStyle.color = '#163E2B';
      containerStyle.borderRightWidth = 3;
      containerStyle.borderLeftWidth = 3;
      containerStyle.borderColor = '#163E2B';
      containerStyle.paddingHorizontal = 8;
    } else if (level === 2) {
      textStyle.fontSize = baseFontSize * 1.2;
      textStyle.fontWeight = 'bold';
      textStyle.color = '#18221E';
      containerStyle.borderRightWidth = 2;
      containerStyle.borderLeftWidth = 2;
      containerStyle.borderColor = '#3D5A47';
      containerStyle.paddingHorizontal = 8;
    } else {
      textStyle.fontSize = baseFontSize * 1.1;
      textStyle.fontWeight = '600';
      textStyle.color = '#18221E';
      containerStyle.borderRightWidth = 2;
      containerStyle.borderLeftWidth = 2;
      containerStyle.borderColor = '#5D6D65';
      containerStyle.paddingHorizontal = 8;
    }
  } else if ('paragraphStyleId' in block && block.paragraphStyleId === 'poetry') {
    textStyle.fontSize = baseFontSize * 0.9;
    textStyle.fontStyle = 'italic';
    textStyle.textAlign = 'center';
    containerStyle.backgroundColor = '#F9FBF5';
    containerStyle.paddingVertical = 8;
  } else if ('paragraphStyleId' in block && block.paragraphStyleId === 'blockquote') {
    textStyle.fontSize = baseFontSize;
    textStyle.fontStyle = 'italic';
    containerStyle.backgroundColor = '#F3F7EF';
    containerStyle.paddingRight = 20;
    containerStyle.paddingVertical = 8;
    containerStyle.borderRightWidth = 3;
    containerStyle.borderRightColor = '#CDE66B';
  } else {
    // Paragraph
    textStyle.fontSize = baseFontSize;
    textStyle.fontWeight = 'normal';
    textStyle.color = '#18221E';
  }

  const containerDynamicStyle: ViewStyle = {
    ...containerStyle,
    borderColor: isActive ? '#163E2B' : (containerStyle.borderColor || 'transparent'),
  };

  const textValue = 'textRun' in block ? block.textRun.text : '';

  return (
    <View style={[styles.blockContainer, containerDynamicStyle]} accessibilityLabel={`Block: ${block.type}`} accessible>
      <TextInput
        ref={(ref) => onRef(block.id, ref)}
        style={[styles.textInput, textStyle]}
        value={textValue}
        onChangeText={handleTextChange}
        onFocus={() => onFocus(block.id)}
        onSelectionChange={handleSelectionChange}
        onKeyPress={handleKeyPress}
        multiline
        textAlignVertical="top"
        textAlign="right"
        spellCheck={false}
        autoCorrect={false}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  blockContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1E8',
    paddingVertical: 4,
    minHeight: 40,
  },
  textInput: {
    padding: 0,
    margin: 0,
  },
  pageBreakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 16,
  },
  pageBreakLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#DCE5D7',
  },
  pageBreakText: {
    marginHorizontal: 8,
    color: '#5D6D65',
    fontSize: 12,
  },
  placeholderContainer: {
    padding: 16,
    backgroundColor: '#EDF1E8',
    borderRadius: 8,
    marginVertical: 8,
    alignItems: 'center',
  },
  placeholderText: {
    color: '#5D6D65',
  },
});
