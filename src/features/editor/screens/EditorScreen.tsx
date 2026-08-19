import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput } from 'react-native';
import { ContentDocument, ContentBlock } from '../../../domain/content';
import { EditorState } from '../state/editor-state';
import { EditorService } from '../services/editor-service';
import { EditorCommand } from '../../../domain/operations/editor-commands';

import { CommandHistory } from '../../../domain/history';

// Mock dependencies or props
interface EditorScreenProps {
  nodeId: string;
  initialDocument: ContentDocument;
  onSave: (doc: ContentDocument) => Promise<void>;
}

export const EditorScreen: React.FC<EditorScreenProps> = ({ nodeId, initialDocument, onSave }) => {
  const [state, setState] = useState<EditorState>({
    document: initialDocument,
    caretPosition: null,
    selection: null,
    saveStatus: 'clean',
    isComposing: false,
  });

  const [history] = useState(() => new CommandHistory());
  const [, setHistoryTick] = useState(0);

  const dispatchCommand = useCallback((command: EditorCommand) => {
    setState(prev => {
      if (!prev.document) return prev;
      
      const inverse = EditorService.invertCommand(prev.document, command);
      const newDoc = EditorService.applyCommand(prev.document, command);
      
      if (inverse) {
        history.push(command, inverse);
        setHistoryTick(t => t + 1);
      }
      
      return { ...prev, document: newDoc, saveStatus: 'pending' };
    });
  }, [history]);

  const handleUndo = useCallback(() => {
    const entry = history.undo();
    if (!entry) return;
    setHistoryTick(t => t + 1);
    
    setState(prev => {
      if (!prev.document) return prev;
      const newDoc = EditorService.applyCommand(prev.document, entry.inverse as EditorCommand);
      return { ...prev, document: newDoc, saveStatus: 'pending' };
    });
  }, [history]);

  const handleRedo = useCallback(() => {
    const entry = history.redo();
    if (!entry) return;
    setHistoryTick(t => t + 1);
    
    setState(prev => {
      if (!prev.document) return prev;
      const newDoc = EditorService.applyCommand(prev.document, entry.command as EditorCommand);
      return { ...prev, document: newDoc, saveStatus: 'pending' };
    });
  }, [history]);

  useEffect(() => {
    if (state.saveStatus === 'pending') {
      const timer = setTimeout(() => {
        setState(prev => ({ ...prev, saveStatus: 'saving' }));
        if (state.document) {
          onSave(state.document).then(() => {
            setState(prev => ({ ...prev, saveStatus: 'saved' }));
          }).catch(() => {
            setState(prev => ({ ...prev, saveStatus: 'error' }));
          });
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.saveStatus, state.document, onSave]);

  if (!state.document) {
    return <View style={styles.container}><Text>Loading...</Text></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.toolbar}>
          <Text 
            accessibilityRole="button"
            accessibilityLabel="Undo action"
            accessibilityState={{ disabled: !history.canUndo() }}
            onPress={handleUndo} 
            style={[styles.button, !history.canUndo() && styles.buttonDisabled]}>
            Undo
          </Text>
          <Text 
            accessibilityRole="button"
            accessibilityLabel="Redo action"
            accessibilityState={{ disabled: !history.canRedo() }}
            onPress={handleRedo} 
            style={[styles.button, !history.canRedo() && styles.buttonDisabled]}>
            Redo
          </Text>
        </View>
        <Text style={styles.status} accessibilityLiveRegion="polite">Status: {state.saveStatus}</Text>
      </View>
      <FlatList
        style={styles.editorArea}
        data={state.document.blocks}
        keyExtractor={(block) => block.id}
        renderItem={({ item: block, index }) => (
          <BlockRenderer 
            block={block} 
            prevBlockId={index > 0 ? state.document!.blocks[index - 1]?.id : undefined}
            onCommand={dispatchCommand} 
          />
        )}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={5}
        removeClippedSubviews={true}
      />
    </View>
  );
};

const BlockRenderer: React.FC<{
  block: ContentBlock;
  prevBlockId?: string;
  onCommand: (command: EditorCommand) => void;
}> = ({ block, prevBlockId, onCommand }) => {
  const [text, setText] = useState(block.type !== 'PageBreak' && 'textRun' in block ? block.textRun.text : '');
  
  useEffect(() => {
    if (block.type !== 'PageBreak' && 'textRun' in block) {
      setText(block.textRun.text);
    }
  }, [block]);

  if (block.type === 'PageBreak') return <View style={styles.pageBreak} />;

  const handleChangeText = (newText: string) => {
    setText(newText);
  };

  return (
    <View style={styles.blockContainer}>
      <TextInput
        style={[styles.textInput, block.type === 'Heading' && styles.headingText]}
        value={text}
        onChangeText={handleChangeText}
        multiline
        textAlign="right" // RTL default
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  status: {
    fontSize: 12,
    color: '#666',
  },
  editorArea: {
    flex: 1,
    padding: 16,
  },
  blockContainer: {
    marginBottom: 12,
  },
  textInput: {
    fontSize: 18,
    fontFamily: 'NotoNastaliqUrdu', // Example font
    minHeight: 48, // Touch target
  },
  headingText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  pageBreak: {
    height: 20,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    marginVertical: 20,
  },
  toolbar: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  button: {
    padding: 8,
    marginRight: 8,
    backgroundColor: '#007AFF',
    color: 'white',
    borderRadius: 4,
    overflow: 'hidden',
    minHeight: 48,
    minWidth: 48,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
});
