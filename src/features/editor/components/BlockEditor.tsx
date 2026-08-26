import React, { useRef, useCallback } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';
import { ContentBlock } from '../../../domain/content';
import { BlockEditorItem } from './BlockEditorItem';

interface BlockEditorProps {
  blocks: ContentBlock[];
  activeBlockId: string | null;
  fontFamily: string;
  baseFontSize: number;
  lineSpacing: number;
  onBlockTextChange: (blockId: string, newText: string) => void;
  onBlockFocus: (blockId: string) => void;
  onBlockSelectionChange: (blockId: string, selection: { start: number; end: number }) => void;
  onSplitBlock: (blockId: string, cursorOffset: number) => void;
  onMergeWithPrevious: (blockId: string) => void;
}

// Container component that maps over ContentBlocks and renders BlockEditorItems
export const BlockEditor = (props: BlockEditorProps) => {
  const {
    blocks,
    activeBlockId,
    fontFamily,
    baseFontSize,
    lineSpacing,
    onBlockTextChange,
    onBlockFocus,
    onBlockSelectionChange,
    onSplitBlock,
    onMergeWithPrevious,
  } = props;

  const refs = useRef<Record<string, TextInput | null>>({});
  const selections = useRef<Record<string, { start: number; end: number }>>({});

  const handleRef = useCallback((blockId: string, ref: TextInput | null) => {
    refs.current[blockId] = ref;
  }, []);

  const handleSelectionChange = useCallback((blockId: string, sel: { start: number; end: number }) => {
    selections.current[blockId] = sel;
    onBlockSelectionChange(blockId, sel);
  }, [onBlockSelectionChange]);

  // Split at the cursor position tracked by the block's selection
  const handleSubmitEditing = useCallback((blockId: string) => {
    const sel = selections.current[blockId];
    const offset = sel ? sel.start : 0;
    onSplitBlock(blockId, offset);

    // After split, focus the next block
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx >= 0 && idx + 1 < blocks.length) {
      const nextId = blocks[idx + 1]?.id;
      if (nextId) {
        setTimeout(() => refs.current[nextId]?.focus(), 50);
      }
    }
  }, [onSplitBlock, blocks]);

  const handleBackspaceAtStart = useCallback((blockId: string) => {
    // Focus previous block before merging
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx > 0) {
      const prevId = blocks[idx - 1]?.id;
      if (prevId) {
        const prevBlock = blocks[idx - 1];
        const prevLen = prevBlock && 'textRun' in prevBlock ? prevBlock.textRun.text.length : 0;
        refs.current[prevId]?.focus();
        setTimeout(() => {
          refs.current[prevId]?.setNativeProps({
            selection: { start: prevLen, end: prevLen },
          });
        }, 50);
      }
    }
    onMergeWithPrevious(blockId);
  }, [onMergeWithPrevious, blocks]);

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      {blocks.map((block) => (
        <BlockEditorItem
          key={block.id}
          block={block}
          isActive={block.id === activeBlockId}
          fontFamily={fontFamily}
          baseFontSize={baseFontSize}
          lineSpacing={lineSpacing}
          onChangeText={onBlockTextChange}
          onFocus={onBlockFocus}
          onSelectionChange={handleSelectionChange}
          onSubmitEditing={handleSubmitEditing}
          onBackspaceAtStart={handleBackspaceAtStart}
          onRef={handleRef}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    paddingBottom: 100, // Extra padding so content isn't hidden behind toolbar
    paddingHorizontal: 16,
    paddingTop: 16,
  }
});
