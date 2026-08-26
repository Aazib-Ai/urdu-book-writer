import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SelectionToolbar } from '../SelectionToolbar';

describe('SelectionToolbar', () => {
  it('renders correctly and handles line cut-off, styling, and headings', () => {
    const onHeadingSelect = jest.fn();
    const onStyleSelect = jest.fn();
    const onInsertLineBreak = jest.fn();
    const onOpenDiacriticsModal = jest.fn();
    const onOpenAutoWritingModal = jest.fn();
    const onPromoteToChapter = jest.fn();
    const onPoetry = jest.fn();
    const onBlockquote = jest.fn();
    const onDelete = jest.fn();
    const onFontSizeSelect = jest.fn();

    const { getByText, getByTestId, getByLabelText } = render(
      <SelectionToolbar
        onHeadingSelect={onHeadingSelect}
        onStyleSelect={onStyleSelect}
        onFontSizeSelect={onFontSizeSelect}
        onInsertLineBreak={onInsertLineBreak}
        onOpenDiacriticsModal={onOpenDiacriticsModal}
        onOpenAutoWritingModal={onOpenAutoWritingModal}
        onPromoteToChapter={onPromoteToChapter}
        onPoetry={onPoetry}
        onBlockquote={onBlockquote}
        onDelete={onDelete}
      />,
    );

    // Verify font size buttons
    const fontBiggerBtn = getByTestId('btn-selection-font-bigger');
    expect(fontBiggerBtn).toBeTruthy();
    fireEvent.press(fontBiggerBtn);
    expect(onFontSizeSelect).toHaveBeenCalledWith(1.1);

    const fontSmallerBtn = getByTestId('btn-selection-font-smaller');
    expect(fontSmallerBtn).toBeTruthy();
    fireEvent.press(fontSmallerBtn);
    expect(onFontSizeSelect).toHaveBeenCalledWith(0.9);

    // Verify line cut-off button
    const lineBreakBtn = getByTestId('btn-selection-line-break');
    expect(lineBreakBtn).toBeTruthy();
    
    fireEvent.press(lineBreakBtn);
    expect(onInsertLineBreak).toHaveBeenCalled();

    // Verify bold
    fireEvent.press(getByText('B'));
    expect(onStyleSelect).toHaveBeenCalledWith('bold');

    // Verify H1
    fireEvent.press(getByText('H1 (باب)'));
    expect(onHeadingSelect).toHaveBeenCalledWith('H1');

    // Verify poetry
    fireEvent.press(getByText('؏ شعر'));
    expect(onPoetry).toHaveBeenCalled();

    // Verify delete
    fireEvent.press(getByText(/حذف/));
    expect(onDelete).toHaveBeenCalled();
  });
});
