import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect } from 'react';
import { 
  requireNativeComponent, 
  UIManager, 
  findNodeHandle, 
  Platform, 
  ViewProps,
  TextInput,
  View
} from 'react-native';

export interface UrduRichEditorProps extends ViewProps {
  initialText?: string;
  rawText?: string;
  onTextChange?: (text: string) => void;
  onSelectionChange?: (start: number, end: number) => void;
  style?: any;
}

export interface UrduRichEditorRef {
  applyBold: () => void;
  applyItalic: () => void;
  applyUnderline: () => void;
  applyColor: (color: string) => void;
  applyFontToSelection: (fontFamily: string) => void;
  applyHeading: (level: 'H1' | 'H2' | 'H3' | 'normal') => void;
  applyFontSizeMultiplier: (multiplier: number) => void;
  insertDiacritic: (char: string) => void;
  setGlobalFont: (fontFamily: string) => void;
  insertText: (text: string) => void;
}

// Ensure it fails gracefully on unsupported platforms like Web/Jest
const isNativeReady = Platform.OS === 'android' && !!UIManager.getViewManagerConfig?.('UrduRichEditText');

// Only require native component if it's available, otherwise fallback
const NativeUrduRichEditText = isNativeReady 
  ? requireNativeComponent<any>('UrduRichEditText') 
  : View; // Temporary fallback component type

const COMMAND_APPLY_STYLE = 1;
const COMMAND_INSERT_DIACRITIC = 2;
const COMMAND_SET_GLOBAL_FONT = 3;
const COMMAND_INSERT_TEXT = 4;

export const UrduRichEditor = forwardRef<UrduRichEditorRef, UrduRichEditorProps>((props, ref) => {
  const nativeRef = useRef(null);
  const selectionRangeRef = useRef({ start: 0, end: 0 });

  // Fallback state for jest/web
  const [mockText, setMockText] = useState(props.initialText || props.rawText || '');
  const [mockSelection, setMockSelection] = useState({ start: 0, end: 0 });

  useEffect(() => {
    if (props.rawText !== undefined) {
      setMockText(props.rawText);
    } else if (props.initialText !== undefined) {
      setMockText(props.initialText);
    }
  }, [props.rawText, props.initialText]);

  useImperativeHandle(ref, () => ({
    applyBold: () => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['bold', start, end],
        );
      }
    },
    applyItalic: () => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['italic', start, end],
        );
      }
    },
    applyUnderline: () => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['underline', start, end],
        );
      }
    },
    applyColor: (color: string) => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['color', start, end, color],
        );
      }
    },
    applyFontToSelection: (fontFamily: string) => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['font', start, end, fontFamily],
        );
      }
    },
    applyHeading: (level: 'H1' | 'H2' | 'H3' | 'normal') => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['heading', start, end, level],
        );
      }
    },
    applyFontSizeMultiplier: (multiplier: number) => {
      if (isNativeReady && nativeRef.current) {
        const { start, end } = selectionRangeRef.current;
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_APPLY_STYLE,
          ['fontSizeMultiplier', start, end, multiplier],
        );
      }
    },
    insertDiacritic: (char: string) => {
      if (isNativeReady && nativeRef.current) {
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_INSERT_DIACRITIC,
          [char],
        );
      } else {
        // Fallback behavior
        const newText = mockText.substring(0, mockSelection.start) + char + mockText.substring(mockSelection.end);
        setMockText(newText);
        props.onTextChange?.(newText);
      }
    },
    setGlobalFont: (fontFamily: string) => {
      if (isNativeReady && nativeRef.current) {
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_SET_GLOBAL_FONT,
          [fontFamily],
        );
      }
    },
    insertText: (text: string) => {
      if (isNativeReady && nativeRef.current) {
        UIManager.dispatchViewManagerCommand(
          findNodeHandle(nativeRef.current),
          COMMAND_INSERT_TEXT,
          [text],
        );
      } else {
        // Fallback behavior
        const newText = mockText.substring(0, mockSelection.start) + text + mockText.substring(mockSelection.end);
        setMockText(newText);
        props.onTextChange?.(newText);
      }
    },
  }));

  if (!isNativeReady) {
    return (
      <TextInput
        ref={nativeRef as any}
        testID={props.testID || "mock-rich-editor"}
        value={mockText}
        onChangeText={(t) => {
          setMockText(t);
          props.onTextChange?.(t);
        }}
        onSelectionChange={(e) => {
          const { start, end } = e.nativeEvent.selection;
          setMockSelection({ start, end });
          selectionRangeRef.current = { start, end };
          props.onSelectionChange?.(start, end);
        }}
        style={props.style}
        multiline
      />
    );
  }

  return (
    <NativeUrduRichEditText
      ref={nativeRef}
      rawText={props.rawText || props.initialText || ''}
      initialText={props.initialText}
      onContentChange={(event: any) => {
        if (props.onTextChange && event.nativeEvent.text !== undefined) {
          props.onTextChange(event.nativeEvent.text);
        }
      }}
      onSelectionChange={(event: any) => {
        const start = event.nativeEvent.start ?? event.nativeEvent.selectionStart ?? 0;
        const end = event.nativeEvent.end ?? event.nativeEvent.selectionEnd ?? 0;
        selectionRangeRef.current = { start, end };
        if (props.onSelectionChange) {
          props.onSelectionChange(start, end);
        }
      }}
      style={props.style}
      {...props}
    />
  );
});

