import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StatsPanel } from '../StatsPanel';
import { BookStats } from '../../models/search-models';
import { NodeId } from '../../../../domain/ids';

jest.mock('../../../../localization/bidi', () => ({
  useRTL: () => ({ isRTL: false }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      if (key === 'stats.readingTimeFormat' && options) {
        return `~${options.minutes} min`;
      }
      return key;
    },
  }),
}));

describe('StatsPanel', () => {
  const mockBookStats: BookStats = {
    totalWords: 1250,
    totalCharacters: 6000,
    totalCharactersWithoutSpaces: 4800,
    totalCodePoints: 6200,
    totalParagraphs: 25,
    totalChapters: 3,
    estimatedPages: 5,
    averageWordsPerPage: 250,
    estimatedReadingTimeMinutes: 7,
    readingSpeedWpm: 180,
    chapterBreakdown: [
      {
        nodeId: 'ch-1' as NodeId,
        title: 'باب 1',
        wordCount: 500,
        characterCount: 2400,
        characterCountWithoutSpaces: 1900,
        codePointCount: 2500,
        paragraphCount: 10,
        readingTimeMinutes: 3,
      },
      {
        nodeId: 'ch-2' as NodeId,
        title: 'باب 2',
        wordCount: 750,
        characterCount: 3600,
        characterCountWithoutSpaces: 2900,
        codePointCount: 3700,
        paragraphCount: 15,
        readingTimeMinutes: 4,
      },
    ],
  };

  it('renders metric cards with word count, characters, paragraphs, reading time, and pages', () => {
    const { getByTestId } = render(
      <StatsPanel
        stats={mockBookStats}
        scope="wholeBook"
        onScopeChange={jest.fn()}
      />
    );

    expect(getByTestId('stat-words')).toBeTruthy();
    expect(getByTestId('stat-characters')).toBeTruthy();
    expect(getByTestId('stat-characters-no-spaces')).toBeTruthy();
    expect(getByTestId('stat-paragraphs')).toBeTruthy();
    expect(getByTestId('stat-pages')).toBeTruthy();
    expect(getByTestId('stat-reading-time')).toBeTruthy();
  });

  it('renders chapter breakdown in wholeBook scope', () => {
    const { getByTestId } = render(
      <StatsPanel
        stats={mockBookStats}
        scope="wholeBook"
        onScopeChange={jest.fn()}
      />
    );

    expect(getByTestId('chapter-stat-item-0')).toBeTruthy();
    expect(getByTestId('chapter-stat-item-1')).toBeTruthy();
  });

  it('supports switching between statistics scopes', () => {
    const onScopeChange = jest.fn();
    const { getByTestId } = render(
      <StatsPanel
        stats={mockBookStats}
        scope="wholeBook"
        onScopeChange={onScopeChange}
        hasSelection={true}
      />
    );

    const chapterBtn = getByTestId('stats-scope-current-chapter');
    fireEvent.press(chapterBtn);
    expect(onScopeChange).toHaveBeenCalledWith('currentChapter');

    const selectionBtn = getByTestId('stats-scope-selection');
    fireEvent.press(selectionBtn);
    expect(onScopeChange).toHaveBeenCalledWith('selection');
  });

  it('toggles Urdu counting rules help box', () => {
    const { getByTestId, queryByTestId } = render(
      <StatsPanel
        stats={mockBookStats}
        scope="wholeBook"
        onScopeChange={jest.fn()}
      />
    );

    expect(queryByTestId('stats-rules-content')).toBeNull();

    const toggleBtn = getByTestId('stats-toggle-rules');
    fireEvent.press(toggleBtn);

    expect(getByTestId('stats-rules-content')).toBeTruthy();
  });
});
