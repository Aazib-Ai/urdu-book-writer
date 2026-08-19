import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PreviewScreen } from '../PreviewScreen';

describe('PreviewScreen', () => {
  it('renders the preview controls and initial page', () => {
    const { getByText } = render(<PreviewScreen />);
    
    expect(getByText('100%')).toBeTruthy();
    expect(getByText('Guides')).toBeTruthy();
    expect(getByText('Spread')).toBeTruthy();
    expect(getByText('Page 1 of 2')).toBeTruthy();
  });

  it('navigates between pages', () => {
    const { getByText } = render(<PreviewScreen />);
    
    expect(getByText('Page 1 of 2')).toBeTruthy();
    
    fireEvent.press(getByText('Next'));
    
    expect(getByText('Page 2 of 2')).toBeTruthy();
  });

  it('zooms in and out', () => {
    const { getByText } = render(<PreviewScreen />);
    
    expect(getByText('100%')).toBeTruthy();
    
    fireEvent.press(getByText('+'));
    expect(getByText('125%')).toBeTruthy();
    
    fireEvent.press(getByText('-'));
    expect(getByText('100%')).toBeTruthy();
  });
});
