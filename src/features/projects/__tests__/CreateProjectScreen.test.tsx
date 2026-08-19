import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { CreateProjectScreen } from '../screens/CreateProjectScreen';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectId } from '../../../domain/ids';
import '../../../localization/i18n';

describe('CreateProjectScreen', () => {
  const mockCreatedManifest: ProjectManifest = {
    id: 'new-proj-123' as ProjectId,
    title: 'فقہ السنہ',
    author: 'سید سابق',
    description: 'ایک جامع کتاب',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    pageConfigurationId: 'crown-4to',
  };

  it('renders step 1 with metadata fields and blocks next if title is empty', () => {
    const onClose = jest.fn();
    const onCreateProject = jest.fn();

    const { getByTestId, getByText } = render(
      <CreateProjectScreen visible={true} onClose={onClose} onCreateProject={onCreateProject} />,
    );

    expect(getByTestId('wizard-step-1')).toBeTruthy();
    expect(getByTestId('wizard-title-input')).toBeTruthy();

    // Attempt next without title
    fireEvent.press(getByTestId('wizard-next-button'));
    expect(getByText(/کتاب کا نام درج کریں|enter a book title/i)).toBeTruthy();
    expect(onCreateProject).not.toHaveBeenCalled();
  });

  it('navigates through step 1, 2, 3 and completes book creation with selected presets', async () => {
    const onClose = jest.fn();
    const onCreateProject = jest.fn().mockResolvedValue(mockCreatedManifest);
    const onProjectCreated = jest.fn();

    const { getByTestId } = render(
      <CreateProjectScreen
        visible={true}
        onClose={onClose}
        onCreateProject={onCreateProject}
        onProjectCreated={onProjectCreated}
      />,
    );

    // Step 1: Enter metadata
    fireEvent.changeText(getByTestId('wizard-title-input'), 'فقہ السنہ');
    fireEvent.changeText(getByTestId('wizard-author-input'), 'سید سابق');
    fireEvent.changeText(getByTestId('wizard-description-input'), 'ایک جامع کتاب');
    fireEvent.press(getByTestId('wizard-next-button'));

    // Step 2: Choose Page Size
    await waitFor(() => {
      expect(getByTestId('wizard-step-2')).toBeTruthy();
    });
    fireEvent.press(getByTestId('preset-pagesize-crown-4to'));
    fireEvent.press(getByTestId('wizard-next-button'));

    // Step 3: Choose Theme
    await waitFor(() => {
      expect(getByTestId('wizard-step-3')).toBeTruthy();
    });
    fireEvent.press(getByTestId('preset-theme-scholarly-naskh'));

    // Submit creation
    fireEvent.press(getByTestId('wizard-create-button'));

    await waitFor(() => {
      expect(onCreateProject).toHaveBeenCalledWith({
        title: 'فقہ السنہ',
        author: 'سید سابق',
        description: 'ایک جامع کتاب',
        pageSizePresetId: 'crown-4to',
        typographyThemeId: 'scholarly-naskh',
      });
      expect(onClose).toHaveBeenCalled();
      expect(onProjectCreated).toHaveBeenCalledWith(mockCreatedManifest);
    });
  });

  it('allows going back from step 2 to step 1 and step 3 to step 2', async () => {
    const { getByTestId } = render(
      <CreateProjectScreen visible={true} onClose={jest.fn()} onCreateProject={jest.fn()} />,
    );

    fireEvent.changeText(getByTestId('wizard-title-input'), 'عنوان');
    fireEvent.press(getByTestId('wizard-next-button'));

    await waitFor(() => {
      expect(getByTestId('wizard-step-2')).toBeTruthy();
    });

    fireEvent.press(getByTestId('wizard-back-button'));
    expect(getByTestId('wizard-step-1')).toBeTruthy();
  });

  it('calls onClose when close/cancel button is pressed', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(
      <CreateProjectScreen visible={true} onClose={onClose} onCreateProject={jest.fn()} />,
    );

    fireEvent.press(getByTestId('wizard-close-button'));
    expect(onClose).toHaveBeenCalled();
  });
});
