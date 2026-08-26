import React, { createRef } from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { UrduRichEditor, UrduRichEditorRef } from '../UrduRichEditor';

describe('UrduRichEditor', () => {
  it('renders correctly in fallback mode with initialText', () => {
    const onTextChange = jest.fn();
    const { getByTestId } = render(
      <UrduRichEditor
        initialText="ابتدائی متن"
        onTextChange={onTextChange}
        testID="test-rich-editor"
      />,
    );

    const input = getByTestId('test-rich-editor');
    expect(input.props.value).toBe('ابتدائی متن');

    fireEvent.changeText(input, 'نیا متن');
    expect(onTextChange).toHaveBeenCalledWith('نیا متن');
  });

  it('handles fallback diacritic and text insertion via ref', () => {
    const ref = createRef<UrduRichEditorRef>();
    const onTextChange = jest.fn();
    render(
      <UrduRichEditor
        ref={ref}
        initialText="کتاب"
        onTextChange={onTextChange}
        testID="test-rich-editor"
      />,
    );

    expect(ref.current).toBeTruthy();
    act(() => {
      ref.current?.insertText(' نئی');
    });
    expect(onTextChange).toHaveBeenCalledWith(' نئیکتاب');

    act(() => {
      ref.current?.insertDiacritic('َ');
    });
    expect(onTextChange).toHaveBeenCalled();
  });

  it('verifies that applyFontSizeMultiplier, applyBold, and applyHeading work on the ref', () => {
    const ref = createRef<UrduRichEditorRef>();
    render(
      <UrduRichEditor
        ref={ref}
        initialText="اردو متن"
        testID="test-rich-editor"
      />,
    );

    expect(ref.current).toBeTruthy();
    expect(typeof ref.current?.applyBold).toBe('function');
    expect(typeof ref.current?.applyHeading).toBe('function');
    expect(typeof ref.current?.applyFontSizeMultiplier).toBe('function');

    expect(() => {
      ref.current?.applyBold();
      ref.current?.applyHeading('H1');
      ref.current?.applyHeading('H2');
      ref.current?.applyHeading('H3');
      ref.current?.applyHeading('normal');
      ref.current?.applyFontSizeMultiplier(1.1);
      ref.current?.applyFontSizeMultiplier(0.9);
    }).not.toThrow();
  });

  it('handles selection changes in fallback mode', () => {
    const onSelectionChange = jest.fn();
    const { getByTestId } = render(
      <UrduRichEditor
        initialText="اردو متن"
        onSelectionChange={onSelectionChange}
        testID="test-rich-editor"
      />,
    );

    const input = getByTestId('test-rich-editor');
    fireEvent(input, 'selectionChange', {
      nativeEvent: { selection: { start: 2, end: 5 } },
    });

    expect(onSelectionChange).toHaveBeenCalledWith(2, 5);
  });
});
