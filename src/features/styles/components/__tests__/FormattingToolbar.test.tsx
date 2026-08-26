import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { FormattingToolbar } from '../FormattingToolbar';
import '../../../../localization/i18n';

describe('FormattingToolbar', () => {
  it('renders direct heading buttons (H1, H2, H3) and triggers paragraph style changes', () => {
    const onParagraphStyleChange = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={onParagraphStyleChange}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    // Open drawer to access full options
    fireEvent.press(getByText('⋯'));

    // H1
    const h1Btn = getByText('عنوان اول (H1)');
    fireEvent.press(h1Btn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'title' });

    // H2
    const h2Btn = getByText('ذیلی عنوان (H2)');
    fireEvent.press(h2Btn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'subtitle' });

    // H3
    const h3Btn = getByText('تیسرا عنوان (H3)');
    fireEvent.press(h3Btn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'heading' });
  });

  it('renders alignment buttons (center, right, justified, left)', () => {
    const onParagraphStyleChange = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        currentParagraphStyle={{ alignment: 'right' } as any}
        onParagraphStyleChange={onParagraphStyleChange}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    // Primary row center toggle
    const centerBtn = getByText('⫸ وسط');
    fireEvent.press(centerBtn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'center' });

    // Open drawer for other alignments
    fireEvent.press(getByText('⋯'));

    fireEvent.press(getByText('دائیں (R)'));
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'right' });

    fireEvent.press(getByText('برابر (J)'));
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'justified' });

    fireEvent.press(getByText('بائیں (L)'));
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'left' });
  });

  it('renders list buttons and triggers bullet, number, and check list commands', () => {
    const onInsertList = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={jest.fn()}
        onInsertList={onInsertList}
      />,
    );

    // Open drawer
    fireEvent.press(getByText('⋯'));

    // Bullet list
    fireEvent.press(getByText('نقطہ وار (•)'));
    expect(onInsertList).toHaveBeenCalledWith('bullet');

    // Numbered list
    fireEvent.press(getByText('عددی (۱، ۲)'));
    expect(onInsertList).toHaveBeenCalledWith('number');

    // Checklist
    fireEvent.press(getByText('چیک باکس (✓)'));
    expect(onInsertList).toHaveBeenCalledWith('check');
  });

  it('renders inline styles (Bold, Italic, Underline, Highlight) and harakat toggle', () => {
    const onCharacterStyleChange = jest.fn();
    const onToggleHarakat = jest.fn();
    const onHighlight = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={onCharacterStyleChange}
        onToggleHarakat={onToggleHarakat}
        onHighlight={onHighlight}
      />,
    );

    // Bold
    fireEvent.press(getByText('B'));
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ fontWeight: 'bold' });

    // Italic
    fireEvent.press(getByText('I'));
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ fontStyle: 'italic' });

    // Underline
    fireEvent.press(getByText('U'));
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ underline: true });

    // Harakat and symbols bar
    fireEvent.press(getByText('◌َ'));
    expect(onToggleHarakat).toHaveBeenCalled();

    // Highlight inside drawer
    fireEvent.press(getByText('⋯'));
    fireEvent.press(getByText('نمایاں (Hl)'));
    expect(onHighlight).toHaveBeenCalled();
  });

  it('handles highlight fallback when onHighlight callback is not provided', () => {
    const onCharacterStyleChange = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={onCharacterStyleChange}
        currentCharacterStyle={{ highlight: false } as any}
      />,
    );

    fireEvent.press(getByText('⋯'));
    fireEvent.press(getByText('نمایاں (Hl)'));
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ highlight: true });
  });

  it('renders color chips and triggers color selection and character style change', () => {
    const onColorSelect = jest.fn();
    const onCharacterStyleChange = jest.fn();
    const { getByLabelText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={onCharacterStyleChange}
        onColorSelect={onColorSelect}
      />,
    );

    // Open color picker
    fireEvent.press(getByLabelText('Text Color'));

    // Press black
    fireEvent.press(getByLabelText('Select color سیاہ'));
    expect(onColorSelect).toHaveBeenCalledWith('#18221E');
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ textColor: '#18221E' });
  });

  it('renders poetry and blockquote buttons and triggers appropriate callbacks', () => {
    const onParagraphStyleChange = jest.fn();
    const onBlockquote = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={onParagraphStyleChange}
        onCharacterStyleChange={jest.fn()}
        onBlockquote={onBlockquote}
      />,
    );

    // Open drawer
    fireEvent.press(getByText('⋯'));

    // Poetry
    fireEvent.press(getByText('شعر / بیت'));
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'poetry' });

    // Blockquote
    fireEvent.press(getByText('اقتباس'));
    expect(onBlockquote).toHaveBeenCalled();
  });

  it('handles blockquote fallback when onBlockquote callback is not provided', () => {
    const onParagraphStyleChange = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={onParagraphStyleChange}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    fireEvent.press(getByText('⋯'));
    fireEvent.press(getByText('اقتباس'));
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'blockquote' });
  });

  it('renders selection action buttons when hasSelection is true', () => {
    const onPromoteToChapter = jest.fn();
    const onDeleteSelection = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        hasSelection={true}
        selectedText="منتخب عنوان"
        onPromoteToChapter={onPromoteToChapter}
        onDeleteSelection={onDeleteSelection}
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    // Open drawer
    fireEvent.press(getByText('⋯'));

    const promoteBtn = getByText('📑 فصل بنائیں (Promote)');
    fireEvent.press(promoteBtn);
    expect(onPromoteToChapter).toHaveBeenCalled();

    // Reopen drawer
    fireEvent.press(getByText('⋯'));
    const deleteBtn = getByText('حذف منتخب (Delete)');
    fireEvent.press(deleteBtn);
    expect(onDeleteSelection).toHaveBeenCalled();
  });

  it('renders inserts (Footnote, Ornament, PageBreak) and triggers callbacks', () => {
    const onInsertFootnote = jest.fn();
    const onInsertOrnament = jest.fn();
    const onInsertPageBreak = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={jest.fn()}
        onInsertFootnote={onInsertFootnote}
        onInsertOrnament={onInsertOrnament}
        onInsertPageBreak={onInsertPageBreak}
      />,
    );

    // Open drawer
    fireEvent.press(getByText('⋯'));

    // Footnote
    fireEvent.press(getByText('حاشیہ / حوالہ [۱]'));
    expect(onInsertFootnote).toHaveBeenCalled();

    // Reopen drawer
    fireEvent.press(getByText('⋯'));
    // Ornament
    fireEvent.press(getByText('محراب و علامت ❦'));
    expect(onInsertOrnament).toHaveBeenCalled();

    // Reopen drawer
    fireEvent.press(getByText('⋯'));
    // Page Break
    fireEvent.press(getByText('صفحہ توڑ (Page Break)'));
    expect(onInsertPageBreak).toHaveBeenCalled();
  });

  it('triggers AutoWriting modal and Diacritics modal correctly', () => {
    const onOpenAutoWritingModal = jest.fn();
    const onOpenDiacriticsModal = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={jest.fn()}
        onOpenAutoWritingModal={onOpenAutoWritingModal}
        onOpenDiacriticsModal={onOpenDiacriticsModal}
      />,
    );

    // Open drawer for Auto-writing
    fireEvent.press(getByText('⋯'));
    fireEvent.press(getByText('🤖 خودکار تحریر'));
    expect(onOpenAutoWritingModal).toHaveBeenCalled();

    // Diacritics fallback via onOpenDiacriticsModal
    fireEvent.press(getByText('◌َ'));
    expect(onOpenDiacriticsModal).toHaveBeenCalled();
  });

  it('opens formatting settings modal when settings trigger or style selector is pressed', () => {
    const { getByText, getAllByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    fireEvent.press(getByText('⋯'));
    expect(getAllByText(/فارمیٹنگ کی ترتیبات/).length).toBeGreaterThan(0);
  });
});
