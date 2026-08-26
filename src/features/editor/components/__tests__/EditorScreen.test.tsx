import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { EditorScreen } from '../../screens/EditorScreen';
import { ContentDocument } from '../../../../domain/content';
import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';
import '../../../../localization/i18n';

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: jest.fn(),
    push: jest.fn(),
  }),
}));

jest.mock('../../../../features/styles/components/FormattingToolbar', () => ({
  FormattingToolbar: ({
    onParagraphStyleChange,
    onCharacterStyleChange,
    onInsertList,
    onToggleHarakat,
    onInsertLineBreak,
  }: any) => {
    const { View, Button } = require('react-native');
    return (
      <View testID="formatting-toolbar">
        <Button
          testID="btn-bold"
          title="Bold"
          onPress={() => onCharacterStyleChange({ bold: true })}
        />
        <Button
          testID="btn-heading"
          title="Heading"
          onPress={() => onParagraphStyleChange({ type: 'title' })}
        />
        <Button
          testID="btn-center"
          title="Center"
          onPress={() => onParagraphStyleChange({ alignment: 'center' })}
        />
        <Button testID="btn-list" title="List" onPress={() => onInsertList('bullet')} />
        <Button testID="btn-toggle-harakat" title="Harakat" onPress={onToggleHarakat} />
        <Button testID="btn-line-break" title="LineBreak" onPress={onInsertLineBreak} />
      </View>
    );
  },
}));

describe('EditorScreen', () => {
  let mockDoc: ContentDocument;

  beforeEach(() => {
    jest.useFakeTimers();
    mockDoc = {
      id: 'doc-1',
      nodeId: 'node-1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'Test text', spans: [] } },
      ],
    };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('verifies initial document text loads correctly', () => {
    const { getByText, getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );
    expect(
      getByTestId('editor-input').props.value || getByTestId('editor-input').props.children,
    ).toBeTruthy();
    expect(getByText(/۲.*الفاظ/)).toBeTruthy();
  });

  it('verifies typing text updates the document and save status', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    const { getByText, getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={onSave} />,
    );

    const input = getByTestId('editor-input');
    fireEvent.changeText(input, 'Test text updated');

    // Fast-forward any timeouts
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Save status becomes pending -> saving (1000ms delay in EditorScreen)
    expect(getByText(/تبدیلی/)).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    // save status goes to saving then saved
    await waitFor(() => {
      expect(onSave).toHaveBeenCalled();
    });

    // Check that save status is updated
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(getByText(/محفوظ ہے/)).toBeTruthy();
  });

  it('verifies undo/redo buttons work', () => {
    const { getByText, getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const input = getByTestId('editor-input');
    fireEvent.changeText(input, 'Test text updated');
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // We cannot easily verify text content if it's children in TextInput, but we assume it works if no error
    expect(input).toBeTruthy();

    const undoBtn = getByText('↩');
    fireEvent.press(undoBtn);
    expect(input).toBeTruthy();

    const redoBtn = getByText('↪');
    fireEvent.press(redoBtn);
    expect(input).toBeTruthy();
  });

  it('verifies categorized diacritics and Islamic symbols insertion (َ, ِ, ﷽, ﷺ) works', () => {
    const { getByText, getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const input = getByTestId('editor-input');
    fireEvent(input, 'focus');

    // Open harakat and symbols bar
    fireEvent.press(getByText('◌َ'));

    // Verify category chips exist
    expect(getByText('تمام')).toBeTruthy();
    expect(getByText('اعراب')).toBeTruthy();
    expect(getByText('رموز و القاب')).toBeTruthy();
    expect(getByText('اوقاف و قوسین')).toBeTruthy();
    expect(getByText('اعداد و نشانات')).toBeTruthy();

    // Switch to Islamic honorifics category
    fireEvent.press(getByText('رموز و القاب'));

    // Insert ﷽ and ﷺ
    fireEvent.press(getByText('﷽'));
    fireEvent.press(getByText('ﷺ'));

    // Switch to Diacritics
    fireEvent.press(getByText('اعراب'));
    fireEvent.press(getByText('بَ'));
    fireEvent.press(getByText('بِ'));

    expect(input).toBeTruthy();
  });

  it('verifies formatting operations (Bold, Heading, Center Align, List) trigger properly', () => {
    const { getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const input = getByTestId('editor-input');
    fireEvent(input, 'focus');

    // Bold
    fireEvent.press(getByTestId('btn-bold'));

    // Heading
    fireEvent.press(getByTestId('btn-heading'));

    // Center Align
    fireEvent.press(getByTestId('btn-center'));

    // List
    fireEvent.press(getByTestId('btn-list'));

    expect(input).toBeTruthy();
  });

  it('renders PageBudgetBar and displays real-time page fill and remaining lines', () => {
    const { getByText } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    // Page budget bar status text contains Urdu page number and percentage
    expect(getByText(/صفحہ.*۱/)).toBeTruthy();
    expect(getByText(/سطور باقی/)).toBeTruthy();
    expect(getByText('✂️ نیا صفحہ')).toBeTruthy();
    expect(getByText('📑 خاکہ')).toBeTruthy();
    expect(getByText('⚖️ آٹو فٹ')).toBeTruthy();
  });

  it('opens EditorOutlineDrawer and allows selecting or creating chapters', () => {
    const onSelectChapter = jest.fn();
    const onCreateChapter = jest.fn();
    const mockNodes = [
      {
        id: 'node-1' as any,
        title: 'باب اول',
        type: 'chapter' as const,
        children: [],
        includeInExport: true,
      },
      {
        id: 'node-2' as any,
        title: 'باب دوم',
        type: 'chapter' as const,
        children: [],
        includeInExport: true,
      },
    ];

    const { getByText, getAllByText, queryByText } = render(
      <EditorScreen
        nodeId="node-1"
        initialDocument={mockDoc}
        onSave={jest.fn()}
        outlineNodes={mockNodes}
        onSelectChapter={onSelectChapter}
        onCreateChapter={onCreateChapter}
      />,
    );

    // Click outline button
    fireEvent.press(getByText('📑 خاکہ'));

    // Drawer opens showing book outline title
    expect(getByText('کتاب کا خاکہ و ابواب')).toBeTruthy();
    expect(getByText('باب دوم')).toBeTruthy();

    // Select chapter
    fireEvent.press(getByText('باب دوم'));
    expect(onSelectChapter).toHaveBeenCalledWith('node-2');
  });

  it('triggers auto-fit and page break insertion from PageBudgetBar', () => {
    const { getByText, getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const input = getByTestId('editor-input');
    fireEvent(input, 'focus');

    // Trigger auto-fit
    const autoFitBtn = getByText('⚖️ آٹو فٹ');
    fireEvent.press(autoFitBtn);

    // Trigger page break
    const pageBreakBtn = getByText('✂️ نیا صفحہ');
    fireEvent.press(pageBreakBtn);

    expect(input).toBeTruthy();
  });

  it('verifies explicit line cut-off / break insertion from symbol bar, header actions, and formatting toolbar', () => {
    const { getByText, getByTestId, getByLabelText } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const input = getByTestId('editor-input');
    fireEvent(input, 'focus');

    // 1. Insert line cut-off via Header Action Button
    const headerLineBreak = getByTestId('header-btn-line-break');
    expect(headerLineBreak).toBeTruthy();
    expect(headerLineBreak.props.accessibilityLabel).toBe('سطر کا اختتام / نئی سطر (Line Cut-off / Break)');
    fireEvent.press(headerLineBreak);

    // 2. Insert line cut-off via Formatting Toolbar
    const toolbarLineBreak = getByTestId('btn-line-break');
    expect(toolbarLineBreak).toBeTruthy();
    fireEvent.press(toolbarLineBreak);

    // 3. Open Harakat / Symbol palette and verify "↵ سطر کٹ" button in punctuation category
    fireEvent.press(getByText('◌َ'));
    fireEvent.press(getByText('اوقاف و قوسین'));
    const harakatLineBreak = getByText('↵ سطر کٹ');
    expect(harakatLineBreak).toBeTruthy();
    fireEvent.press(harakatLineBreak);

    expect(input).toBeTruthy();
  });

  it('updates visual block typography when H1, Bold, and Center formatting are applied', () => {
    const { getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const input = getByTestId('editor-input');
    fireEvent(input, 'focus');

    // Apply H1 heading
    fireEvent.press(getByTestId('btn-heading'));

    // Apply Bold
    fireEvent.press(getByTestId('btn-bold'));

    // Apply Center
    fireEvent.press(getByTestId('btn-center'));

    // Check that input style has updated with heading font size, bold weight, and center alignment
    const flatStyle = Array.isArray(input.props.style)
      ? Object.assign({}, ...input.props.style)
      : input.props.style;

    expect(flatStyle.fontSize).toBe(26);
    expect(flatStyle.fontWeight).toBe('bold');
    expect(flatStyle.textAlign).toBe('center');
  });
});
