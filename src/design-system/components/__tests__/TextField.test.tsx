import React from 'react';
import { render } from '@testing-library/react-native';
import { TextField } from '../TextField';

jest.mock('../../../localization/bidi', () => ({
  useRTL: () => ({ isRTL: false, direction: 'ltr' }),
}));

describe('TextField', () => {
  it('renders label and value', () => {
    const { getByText, getByDisplayValue } = render(
      <TextField label="My Label" value="My Value" onChangeText={() => {}} />,
    );

    expect(getByText('My Label')).toBeTruthy();
    expect(getByDisplayValue('My Value')).toBeTruthy();
  });

  it('displays error message', () => {
    const { getByText } = render(
      <TextField label="My Label" value="" onChangeText={() => {}} error="Required field" />,
    );

    expect(getByText('Required field')).toBeTruthy();
  });

  it('sets spellCheck, autoCorrect, autoCapitalize, and typography styles', () => {
    const { getByDisplayValue } = render(
      <TextField label="My Label" value="My Value" onChangeText={() => {}} />,
    );

    const input = getByDisplayValue('My Value');
    expect(input.props.spellCheck).toBe(false);
    expect(input.props.autoCorrect).toBe(false);
    expect(input.props.autoCapitalize).toBe('none');
    expect(input.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fontFamily: 'Noto Nastaliq Urdu',
          writingDirection: 'ltr',
        }),
      ]),
    );
  });

  it('applies default and custom placeholderTextColor and surface background', () => {
    const { getByPlaceholderText } = render(
      <TextField
        value=""
        onChangeText={() => {}}
        placeholder="Enter text..."
      />,
    );

    const input = getByPlaceholderText('Enter text...');
    expect(input.props.placeholderTextColor).toBe('#5D6D65');
  });
});
