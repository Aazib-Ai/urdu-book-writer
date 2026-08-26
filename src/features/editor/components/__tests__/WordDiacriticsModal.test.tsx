import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WordDiacriticsModal } from '../WordDiacriticsModal';
import { DiacriticsService } from '../../services/diacritics-service';

jest.mock('../../services/diacritics-service', () => ({
  DiacriticsService: {
    decompose: jest.fn(),
    autoTashkeel: jest.fn(),
  },
}));

describe('WordDiacriticsModal', () => {
  const mockProps = {
    visible: true,
    word: 'محمد',
    onClose: jest.fn(),
    onApply: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (DiacriticsService.decompose as jest.Mock).mockImplementation((w) => w.split(''));
    (DiacriticsService.autoTashkeel as jest.Mock).mockReturnValue('مُحَمَّد');
  });

  it('renders correctly when visible', () => {
    const { getByText, getByTestId } = render(<WordDiacriticsModal {...mockProps} />);
    expect(getByText('اعراب')).toBeTruthy();
    expect(getByTestId('live-preview').props.children).toBe('محمد');
  });

  it('does not render when not visible', () => {
    const { queryByText } = render(<WordDiacriticsModal {...mockProps} visible={false} />);
    expect(queryByText('اعراب')).toBeNull();
  });

  it('applies diacritic to the selected letter', () => {
    (DiacriticsService.decompose as jest.Mock).mockReturnValue(['م', 'ح', 'م', 'د']);
    const { getByLabelText, getByTestId } = render(<WordDiacriticsModal {...mockProps} />);
    
    // By default, the last letter ('د') should be selected
    fireEvent.press(getByLabelText('Apply زبر')); // \u064E

    expect(getByTestId('live-preview').props.children).toBe('محم' + 'د\u064E');
  });

  it('calls onApply with the vocalized word', () => {
    (DiacriticsService.decompose as jest.Mock).mockReturnValue(['م', 'ح', 'م', 'د']);
    const { getByText } = render(<WordDiacriticsModal {...mockProps} />);
    
    fireEvent.press(getByText('شامل کریں')); // Apply button
    expect(mockProps.onApply).toHaveBeenCalledWith('محمد');
  });

  it('calls autoTashkeel when Auto-Tashkeel is pressed', () => {
    (DiacriticsService.decompose as jest.Mock)
      .mockReturnValueOnce(['م', 'ح', 'م', 'د']) // Initial
      .mockReturnValueOnce(['مُ', 'حَ', 'مَّ', 'د']); // After auto

    const { getByText, getByTestId } = render(<WordDiacriticsModal {...mockProps} />);
    
    fireEvent.press(getByText('خودکار اعراب'));
    expect(DiacriticsService.autoTashkeel).toHaveBeenCalledWith('محمد');
    expect(getByTestId('live-preview').props.children).toBe('مُحَمَّد');
  });

  it('removes diacritics when Remove button is pressed', () => {
    (DiacriticsService.decompose as jest.Mock).mockReturnValue(['مُ', 'حَ', 'مَّ', 'د']);
    const { getByText, getByTestId } = render(<WordDiacriticsModal {...mockProps} word="مُحَمَّد" />);
    
    fireEvent.press(getByText('اعراب ہٹائیں'));
    expect(getByTestId('live-preview').props.children).toBe('محمد');
  });
});
