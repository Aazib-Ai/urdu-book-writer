import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import IndexScreen from '../index';
import WriteScreen from '../write';
import OutlineScreen from '../outline';
import PreviewScreen from '../preview';
import { ProjectProvider } from '../../../features/projects/context/ProjectContext';
import '../../../localization/i18n';

// Mock expo-router
jest.mock('expo-router', () => {
  const React = require('react');
  return {
    useRouter: () => ({
      push: jest.fn(),
      replace: jest.fn(),
    }),
    useLocalSearchParams: () => ({}),
    useFocusEffect: (cb: any) => {
      React.useEffect(cb, [cb]);
    },
  };
});

describe('Screens smoke test', () => {
  it('renders index (library) screen', async () => {
    const { getByTestId } = render(
      <ProjectProvider>
        <IndexScreen />
      </ProjectProvider>,
    );
    await waitFor(() => {
      expect(getByTestId('library-loading') || getByTestId('library-empty')).toBeTruthy();
    });
  });

  it('renders write screen', async () => {
    const { getByText } = render(
      <ProjectProvider>
        <WriteScreen />
      </ProjectProvider>,
    );
    await waitFor(() => {
      expect(getByText(/کوئی کتاب موجود نہیں|کوئی پروجیکٹ منتخب نہیں کیا گیا/)).toBeTruthy();
    });
  });

  it('renders outline screen', async () => {
    const { getByText } = render(
      <ProjectProvider>
        <OutlineScreen />
      </ProjectProvider>,
    );
    await waitFor(() => {
      expect(getByText(/کوئی کتاب موجود نہیں|کوئی پروجیکٹ منتخب نہیں کیا گیا/)).toBeTruthy();
    });
  });

  it('renders preview screen', async () => {
    const { getAllByText } = render(
      <ProjectProvider>
        <PreviewScreen />
      </ProjectProvider>,
    );
    await waitFor(() => {
      expect(getAllByText(/کوئی مواد نہیں|پیش نظارہ/).length).toBeGreaterThan(0);
    });
  });
});
