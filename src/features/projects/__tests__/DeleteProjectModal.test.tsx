import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { DeleteProjectModal } from '../components/DeleteProjectModal';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectId } from '../../../domain/ids';
import '../../../localization/i18n';

describe('DeleteProjectModal', () => {
  const mockProject: ProjectManifest = {
    id: 'test-proj-delete' as ProjectId,
    title: 'کتاب الحذف',
    author: 'مؤلف',
    description: '',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  };

  it('names the book title and displays irreversible action warning', () => {
    const { getByText } = render(
      <DeleteProjectModal
        visible={true}
        project={mockProject}
        onClose={jest.fn()}
        onConfirmDelete={jest.fn()}
      />,
    );

    expect(getByText(/کتاب الحذف/)).toBeTruthy();
    expect(getByText(/واپس نہیں کیا جا سکتا|cannot be undone/i)).toBeTruthy();
  });

  it('calls onConfirmDelete when confirm button is pressed', async () => {
    const onConfirmDelete = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();

    const { getByTestId } = render(
      <DeleteProjectModal
        visible={true}
        project={mockProject}
        onClose={onClose}
        onConfirmDelete={onConfirmDelete}
      />,
    );

    fireEvent.press(getByTestId('delete-confirm-button'));

    await waitFor(() => {
      expect(onConfirmDelete).toHaveBeenCalledWith(mockProject);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('calls onClose when cancel button is pressed', () => {
    const onClose = jest.fn();
    const onConfirmDelete = jest.fn();

    const { getByTestId } = render(
      <DeleteProjectModal
        visible={true}
        project={mockProject}
        onClose={onClose}
        onConfirmDelete={onConfirmDelete}
      />,
    );

    fireEvent.press(getByTestId('delete-cancel-button'));
    expect(onClose).toHaveBeenCalled();
    expect(onConfirmDelete).not.toHaveBeenCalled();
  });
});
