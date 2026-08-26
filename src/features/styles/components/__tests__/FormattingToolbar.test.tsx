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

    // H1
    const h1Btn = getByText('H1');
    fireEvent.press(h1Btn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'title' });

    // H2
    const h2Btn = getByText('H2');
    fireEvent.press(h2Btn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'subtitle' });

    // H3
    const h3Btn = getByText('H3');
    fireEvent.press(h3Btn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ type: 'heading' });
  });

  it('renders direct alignment buttons (center, right, justified, left)', () => {
    const onParagraphStyleChange = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        currentParagraphStyle={{ alignment: 'right' } as any}
        onParagraphStyleChange={onParagraphStyleChange}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    // Center alignment
    const centerBtn = getByText(/⫸ وسط ⫷/);
    fireEvent.press(centerBtn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'center' });

    // Right alignment
    const rightBtn = getByText(/دائیں →/);
    fireEvent.press(rightBtn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'right' });

    // Justified alignment
    const justifyBtn = getByText(/⇹ برابر/);
    fireEvent.press(justifyBtn);
    expect(onParagraphStyleChange).toHaveBeenCalledWith({ alignment: 'justified' });

    // Left alignment
    const leftBtn = getByText(/← بائیں/);
    fireEvent.press(leftBtn);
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

    // Bullet list
    fireEvent.press(getByText('• فہرست'));
    expect(onInsertList).toHaveBeenCalledWith('bullet');

    // Numbered list
    fireEvent.press(getByText('۱. نمبر'));
    expect(onInsertList).toHaveBeenCalledWith('number');

    // Checklist
    fireEvent.press(getByText('☐ چیک'));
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

    // Highlight callback
    fireEvent.press(getByText('نمایاں'));
    expect(onHighlight).toHaveBeenCalled();

    // Harakat and symbols bar
    fireEvent.press(getByText(/◌َ رموز و اعراب/));
    expect(onToggleHarakat).toHaveBeenCalled();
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

    fireEvent.press(getByText('نمایاں'));
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ highlight: true });
  });

  it('renders color chips and triggers color selection and character style change', () => {
    const onColorSelect = jest.fn();
    const onCharacterStyleChange = jest.fn();
    const { getByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={onCharacterStyleChange}
        onColorSelect={onColorSelect}
      />,
    );

    // Press black
    fireEvent.press(getByText('سیاہ'));
    expect(onColorSelect).toHaveBeenCalledWith('#18221E');
    expect(onCharacterStyleChange).toHaveBeenCalledWith({ textColor: '#18221E' });

    // Press green
    fireEvent.press(getByText('سبز'));
    expect(onColorSelect).toHaveBeenCalledWith('#163E2B');

    // Press gold
    fireEvent.press(getByText('سنہری'));
    expect(onColorSelect).toHaveBeenCalledWith('#B45309');

    // Press red
    fireEvent.press(getByText('سرخ'));
    expect(onColorSelect).toHaveBeenCalledWith('#DC2626');

    // Press blue
    fireEvent.press(getByText('نیلا'));
    expect(onColorSelect).toHaveBeenCalledWith('#2563EB');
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

    // Poetry
    fireEvent.press(getByText('شعر'));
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

    const promoteBtn = getByText('📑 فصل بنائیں');
    fireEvent.press(promoteBtn);
    expect(onPromoteToChapter).toHaveBeenCalled();

    const deleteBtn = getByText('حذف');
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

    // Footnote
    fireEvent.press(getByText('[۱] حاشیہ'));
    expect(onInsertFootnote).toHaveBeenCalled();

    // Ornament
    fireEvent.press(getByText('❦'));
    expect(onInsertOrnament).toHaveBeenCalled();

    // Page Break
    fireEvent.press(getByText('✂️ صفحہ توڑ'));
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

    // Auto-writing
    fireEvent.press(getByText('🤖 خودکار تحریر'));
    expect(onOpenAutoWritingModal).toHaveBeenCalled();

    // Diacritics fallback via onOpenDiacriticsModal
    fireEvent.press(getByText(/◌َ رموز و اعراب/));
    expect(onOpenDiacriticsModal).toHaveBeenCalled();
  });

  it('opens formatting settings modal when settings trigger or style selector is pressed', () => {
    const { getByText, getAllByText } = render(
      <FormattingToolbar
        onParagraphStyleChange={jest.fn()}
        onCharacterStyleChange={jest.fn()}
      />,
    );

    fireEvent.press(getByText('Aa ⚙ ترتیبات'));
    expect(getAllByText(/فارمیٹنگ کی ترتیبات/).length).toBeGreaterThan(0);
  });
});
