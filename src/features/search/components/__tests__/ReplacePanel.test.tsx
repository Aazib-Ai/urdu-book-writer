import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ReplacePanel } from '../ReplacePanel';
import { SearchResult, SearchOptions } from '../../models/search-models';
import { NodeId, BlockId } from '../../../../domain/ids';

jest.mock('../../../../localization/bidi', () => ({
  useRTL: () => ({ isRTL: false }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      if (key === 'search.matchCount' && options) {
        return `${options.current} of ${options.total}`;
      }
      return key;
    },
  }),
}));

describe('ReplacePanel', () => {
  const defaultOptions: SearchOptions = {
    normalizeDiacritics: true,
    normalizeVariants: true,
    normalizeDigits: true,
    caseSensitive: false,
    wholeWord: false,
  };

  const sampleResults: SearchResult[] = [
    {
      id: 'res-1',
      chapterNodeId: 'node-1' as NodeId,
      chapterTitle: 'Chapter 1',
      blockId: 'b-1' as BlockId,
      blockIndex: 0,
      offset: 0,
      matchLength: 4,
      matchedText: 'کتاب',
      previewContext: { before: '', match: 'کتاب', after: ' کا نام' },
    },
  ];

  it('renders search and replace fields with inputs', () => {
    const onQueryChange = jest.fn();
    const onReplacementTextChange = jest.fn();

    const { getByTestId } = render(
      <ReplacePanel
        query="کتاب"
        onQueryChange={onQueryChange}
        replacementText="رسالہ"
        onReplacementTextChange={onReplacementTextChange}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
        onReplaceCurrent={jest.fn()}
        onReplaceAll={jest.fn()}
      />,
    );

    const searchInput = getByTestId('replace-search-input');
    const replaceInput = getByTestId('replace-replacement-input');

    expect(searchInput.props.value).toBe('کتاب');
    expect(replaceInput.props.value).toBe('رسالہ');

    fireEvent.changeText(replaceInput, 'مجلہ');
    expect(onReplacementTextChange).toHaveBeenCalledWith('مجلہ');
  });

  it('triggers onReplaceCurrent when Replace button is pressed', () => {
    const onReplaceCurrent = jest.fn();

    const { getByTestId } = render(
      <ReplacePanel
        query="کتاب"
        onQueryChange={jest.fn()}
        replacementText="رسالہ"
        onReplacementTextChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
        onReplaceCurrent={onReplaceCurrent}
        onReplaceAll={jest.fn()}
      />,
    );

    const replaceBtn = getByTestId('replace-current-button');
    fireEvent.press(replaceBtn);
    expect(onReplaceCurrent).toHaveBeenCalledTimes(1);
  });

  it('shows confirmation modal before Replace All and confirms replacement', () => {
    const onReplaceAll = jest.fn();

    const { getByTestId } = render(
      <ReplacePanel
        query="کتاب"
        onQueryChange={jest.fn()}
        replacementText="رسالہ"
        onReplacementTextChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
        onReplaceCurrent={jest.fn()}
        onReplaceAll={onReplaceAll}
      />,
    );

    const replaceAllBtn = getByTestId('replace-all-button');
    fireEvent.press(replaceAllBtn);

    // Modal appears
    const confirmBtn = getByTestId('confirm-replace-all-proceed');
    fireEvent.press(confirmBtn);
    expect(onReplaceAll).toHaveBeenCalledTimes(1);
  });

  it('can cancel replace-all in confirmation modal', () => {
    const onReplaceAll = jest.fn();

    const { getByTestId } = render(
      <ReplacePanel
        query="کتاب"
        onQueryChange={jest.fn()}
        replacementText="رسالہ"
        onReplacementTextChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
        onReplaceCurrent={jest.fn()}
        onReplaceAll={onReplaceAll}
      />,
    );

    const replaceAllBtn = getByTestId('replace-all-button');
    fireEvent.press(replaceAllBtn);

    const cancelBtn = getByTestId('confirm-replace-all-cancel');
    fireEvent.press(cancelBtn);

    expect(onReplaceAll).not.toHaveBeenCalled();
  });
});
