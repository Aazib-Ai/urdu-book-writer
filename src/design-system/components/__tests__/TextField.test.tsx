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
});
