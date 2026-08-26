import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SearchPanel } from '../SearchPanel';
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

describe('SearchPanel', () => {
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
    {
      id: 'res-2',
      chapterNodeId: 'node-1' as NodeId,
      chapterTitle: 'Chapter 1',
      blockId: 'b-2' as BlockId,
      blockIndex: 1,
      offset: 10,
      matchLength: 4,
      matchedText: 'کتاب',
      previewContext: { before: 'یہ دوسری ', match: 'کتاب', after: ' ہے۔' },
    },
  ];

  it('renders search input and triggers onQueryChange', () => {
    const onQueryChange = jest.fn();
    const { getByTestId } = render(
      <SearchPanel
        query="کتاب"
        onQueryChange={onQueryChange}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
      />,
    );

    const input = getByTestId('search-input');
    expect(input.props.value).toBe('کتاب');

    fireEvent.changeText(input, 'نئی تلاش');
    expect(onQueryChange).toHaveBeenCalledWith('نئی تلاش');
  });

  it('renders match count and supports previous/next navigation', () => {
    const onNext = jest.fn();
    const onPrevious = jest.fn();

    const { getByTestId } = render(
      <SearchPanel
        query="کتاب"
        onQueryChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={onNext}
        onPrevious={onPrevious}
      />,
    );

    const matchCount = getByTestId('search-match-count');
    expect(matchCount.props.children).toBe('1 of 2');

    const nextBtn = getByTestId('search-next-button');
    fireEvent.press(nextBtn);
    expect(onNext).toHaveBeenCalledTimes(1);

    const prevBtn = getByTestId('search-prev-button');
    fireEvent.press(prevBtn);
    expect(onPrevious).toHaveBeenCalledTimes(1);
  });

  it('switches search scope between currentChapter and wholeBook', () => {
    const onScopeChange = jest.fn();
    const { getByTestId } = render(
      <SearchPanel
        query=""
        onQueryChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={onScopeChange}
        results={[]}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
      />,
    );

    const wholeBookBtn = getByTestId('scope-whole-book');
    fireEvent.press(wholeBookBtn);
    expect(onScopeChange).toHaveBeenCalledWith('wholeBook');
  });

  it('toggles options when options disclosure is opened', () => {
    const onOptionsChange = jest.fn();
    const { getByTestId } = render(
      <SearchPanel
        query=""
        onQueryChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={onOptionsChange}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={[]}
        currentIndex={0}
        onSelectResult={jest.fn()}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
      />,
    );

    const toggleBtn = getByTestId('search-toggle-options');
    fireEvent.press(toggleBtn);

    const caseOpt = getByTestId('option-match-case');
    fireEvent.press(caseOpt);
    expect(onOptionsChange).toHaveBeenCalledWith({
      ...defaultOptions,
      caseSensitive: true,
    });
  });

  it('allows clicking result snippets in results list', () => {
    const onSelectResult = jest.fn();
    const { getByTestId } = render(
      <SearchPanel
        query="کتاب"
        onQueryChange={jest.fn()}
        options={defaultOptions}
        onOptionsChange={jest.fn()}
        scope="currentChapter"
        onScopeChange={jest.fn()}
        results={sampleResults}
        currentIndex={0}
        onSelectResult={onSelectResult}
        onNext={jest.fn()}
        onPrevious={jest.fn()}
      />,
    );

    const item1 = getByTestId('search-result-item-1');
    fireEvent.press(item1);
    expect(onSelectResult).toHaveBeenCalledWith(1);
  });
});
