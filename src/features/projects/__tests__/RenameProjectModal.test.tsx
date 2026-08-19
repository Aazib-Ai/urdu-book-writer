import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { RenameProjectModal } from '../components/RenameProjectModal';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectId } from '../../../domain/ids';
import '../../../localization/i18n';

describe('RenameProjectModal', () => {
  const mockProject: ProjectManifest = {
    id: 'test-proj-1' as ProjectId,
    title: 'پرانا نام',
    author: 'مصنف',
    description: '',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  };

  it('renders with initial title', () => {
    const { getByDisplayValue } = render(
      <RenameProjectModal
        visible={true}
        project={mockProject}
        onClose={jest.fn()}
        onSave={jest.fn()}
      />,
    );

    expect(getByDisplayValue('پرانا نام')).toBeTruthy();
  });

  it('shows error when submitting empty title', async () => {
    const onSave = jest.fn();
    const { getByTestId, getByText } = render(
      <RenameProjectModal
        visible={true}
        project={mockProject}
        onClose={jest.fn()}
        onSave={onSave}
      />,
    );

    fireEvent.changeText(getByTestId('rename-title-input'), '   ');
    fireEvent.press(getByTestId('rename-save-button'));

    await waitFor(() => {
      expect(onSave).not.toHaveBeenCalled();
      expect(getByText(/خالی نہیں ہو سکتا|cannot be empty/i)).toBeTruthy();
    });
  });

  it('calls onSave with trimmed title when valid', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();

    const { getByTestId } = render(
      <RenameProjectModal visible={true} project={mockProject} onClose={onClose} onSave={onSave} />,
    );

    fireEvent.changeText(getByTestId('rename-title-input'), ' نیا نام ');
    fireEvent.press(getByTestId('rename-save-button'));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(mockProject, 'نیا نام');
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('calls onClose when cancel is pressed', () => {
    const onClose = jest.fn();

    const { getByTestId } = render(
      <RenameProjectModal
        visible={true}
        project={mockProject}
        onClose={onClose}
        onSave={jest.fn()}
      />,
    );

    fireEvent.press(getByTestId('rename-cancel-button'));
    expect(onClose).toHaveBeenCalled();
  });
});
