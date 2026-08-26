import React from 'react';
import { render } from '@testing-library/react-native';
import { SettingsScreen } from '../SettingsScreen';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('../../../localization/bidi', () => ({
  useRTL: () => ({ isRTL: false }),
}));

jest.mock('../../../localization/i18n', () => ({
  changeLanguage: jest.fn(),
}));

describe('SettingsScreen Accessibility and Rendering', () => {
  it('renders settings sections correctly', () => {
    const { getByText, getByRole, queryByText } = render(<SettingsScreen />);

    expect(getByText('settings.title')).toBeTruthy();
    expect(getByText('settings.language')).toBeTruthy();
    expect(getByText('settings.about')).toBeTruthy();

    // Check roles
    expect(getByRole('switch')).toBeTruthy();
    expect(getByRole('button', { name: 'settings.licenses' })).toBeTruthy();
    expect(getByRole('button', { name: 'settings.clearCache' })).toBeTruthy();
  });

  it('renders LTR back button arrow correctly', () => {
    const { getByText } = render(<SettingsScreen />);
    expect(getByText('←')).toBeTruthy();
  });

  it('has accessible clear cache button', () => {
    const { getByRole } = render(<SettingsScreen />);
    const button = getByRole('button', { name: 'settings.clearCache' });

    // Verify accessibility hints are passed
    expect(button.props.accessibilityHint).toBeDefined();
  });
});
