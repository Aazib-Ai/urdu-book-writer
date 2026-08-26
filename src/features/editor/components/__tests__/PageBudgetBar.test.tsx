import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PageBudgetBar } from '../PageBudgetBar';
import { PageBudgetResult } from '../../services/page-budget';

describe('PageBudgetBar', () => {
  const defaultBudget: PageBudgetResult = {
    totalHeight: 400,
    pageHeight: 800,
    pageCount: 1,
    currentPage: 1,
    fillPercentage: 50,
    remainingLines: 15,
    status: 'normal',
    pageBoundaries: [],
  };

  it('renders status text and word count without squishing (BUG-10)', () => {
    const { getByText } = render(
      <PageBudgetBar
        pageBudget={defaultBudget}
        onInsertPageBreak={jest.fn()}
        onAutoFit={jest.fn()}
        onOpenOutline={jest.fn()}
        viewMode="continuous"
        onToggleViewMode={jest.fn()}
        saveStatusText="محفوظ ہے"
        wordCount={35}
      />,
    );

    expect(getByText(/محفوظ ہے.*۳۵.*الفاظ/)).toBeTruthy();
    expect(getByText(/صفحہ.*۱.*۵۰٪/)).toBeTruthy();
  });

  it('calls action callbacks when buttons are tapped', () => {
    const onAutoFit = jest.fn();
    const onInsertPageBreak = jest.fn();
    const onOpenOutline = jest.fn();
    const onToggleViewMode = jest.fn();

    const { getByLabelText } = render(
      <PageBudgetBar
        pageBudget={defaultBudget}
        onInsertPageBreak={onInsertPageBreak}
        onAutoFit={onAutoFit}
        onOpenOutline={onOpenOutline}
        viewMode="continuous"
        onToggleViewMode={onToggleViewMode}
      />,
    );

    fireEvent.press(getByLabelText('Auto-fit'));
    expect(onAutoFit).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('New page'));
    expect(onInsertPageBreak).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('Outline'));
    expect(onOpenOutline).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('Toggle view mode'));
    expect(onToggleViewMode).toHaveBeenCalledTimes(1);
  });
});
