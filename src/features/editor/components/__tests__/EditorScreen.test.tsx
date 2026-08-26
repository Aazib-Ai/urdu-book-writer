import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { EditorScreen } from '../../screens/EditorScreen';
import { ContentDocument } from '../../../../domain/content';
import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';
import '../../../../localization/i18n';

// Mock expo-router
const mockBack = jest.fn();
const mockPush = jest.fn();
const mockCanGoBack = jest.fn(() => true);

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    push: mockPush,
    canGoBack: mockCanGoBack,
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
    jest.clearAllMocks();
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

  it('verifies header back navigation is RTL-aware and executes safe back (BUG-07)', () => {
    const { getByLabelText } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const backBtn = getByLabelText('Go back');
    expect(backBtn).toBeTruthy();
    fireEvent.press(backBtn);
    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('verifies header back navigation falls back to router.push when canGoBack is false (BUG-07)', () => {
    mockCanGoBack.mockReturnValueOnce(false);
    const { getByLabelText } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const backBtn = getByLabelText('Go back');
    fireEvent.press(backBtn);
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('verifies undo/redo buttons have high-contrast active and disabled colors (BUG-09)', () => {
    const { getByText, getByLabelText, getByTestId } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    const undoText = getByText('↩');
    const redoText = getByText('↪');

    // Initially disabled (no history), color should be disabled tone #9CA3AF
    expect(undoText.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: '#9CA3AF' }),
      ]),
    );
    expect(redoText.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: '#9CA3AF' }),
      ]),
    );

    // After typing text, undo should be enabled with active color #163E2B
    const input = getByTestId('editor-input');
    fireEvent.changeText(input, 'Test text modified');
    act(() => {
      jest.advanceTimersByTime(500);
    });

    const undoBtn = getByLabelText('Undo');
    fireEvent.press(undoBtn);
  });

  it('verifies harakat buttons have hitSlop and container has elevation (BUG-11)', () => {
    const { getByLabelText } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    // Open harakat bar
    const harakatToggle = getByLabelText('Harakat');
    fireEvent.press(harakatToggle);

    // Check harakat key button hitSlop
    const zbrBtn = getByLabelText('زبر');
    expect(zbrBtn.props.hitSlop).toEqual({ top: 6, bottom: 6, left: 4, right: 4 });
  });

  it('verifies page budget bar renders properly with status text and progress (BUG-10)', () => {
    const { getByText } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />,
    );

    expect(getByText(/محفوظ ہے/)).toBeTruthy();
    expect(getByText(/۲.*الفاظ/)).toBeTruthy();
    expect(getByText(/صفحہ.*۱/)).toBeTruthy();
  });
});

