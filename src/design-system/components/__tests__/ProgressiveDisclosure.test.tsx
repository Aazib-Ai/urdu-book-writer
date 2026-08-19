import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProgressiveDisclosure } from '../ProgressiveDisclosure';
import { Text } from 'react-native';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('ProgressiveDisclosure', () => {
  it('shows basic content and hides advanced content initially', () => {
    const { getByText, queryByText } = render(
      <ProgressiveDisclosure advancedContent={<Text>Advanced stuff</Text>}>
        <Text>Basic stuff</Text>
      </ProgressiveDisclosure>,
    );

    expect(getByText('Basic stuff')).toBeTruthy();
    expect(queryByText('Advanced stuff')).toBeNull();
  });

  it('toggles advanced content when button is pressed', () => {
    const { getByText, getByRole } = render(
      <ProgressiveDisclosure advancedContent={<Text>Advanced stuff</Text>}>
        <Text>Basic stuff</Text>
      </ProgressiveDisclosure>,
    );

    const button = getByRole('button');
    fireEvent.press(button);

    expect(getByText('Advanced stuff')).toBeTruthy();
  });
});
