import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { OnboardingScreen, checkOnboardingStatus } from '../screens/OnboardingScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ 
    t: (key: string, def: string) => def,
    i18n: { language: 'en', changeLanguage: jest.fn() }
  }),
  initReactI18next: { type: '3rdParty', init: jest.fn() },
}));

describe('OnboardingScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly and completes flow', async () => {
    const onComplete = jest.fn();
    const { getByText } = render(<OnboardingScreen onComplete={onComplete} />);

    // Click Next 3 times
    fireEvent.press(getByText('Next'));
    fireEvent.press(getByText('Next'));
    fireEvent.press(getByText('Next'));
    
    // Last slide has 'Start'
    fireEvent.press(getByText('Start'));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@onboarding_complete', 'true');
      expect(onComplete).toHaveBeenCalled();
    });
  });

  it('skips onboarding', async () => {
    const onComplete = jest.fn();
    const { getByText } = render(<OnboardingScreen onComplete={onComplete} />);

    fireEvent.press(getByText('Skip'));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@onboarding_complete', 'true');
      expect(onComplete).toHaveBeenCalled();
    });
  });

  it('checks onboarding status', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('true');
    const result = await checkOnboardingStatus();
    expect(result).toBe(true);
  });
});
