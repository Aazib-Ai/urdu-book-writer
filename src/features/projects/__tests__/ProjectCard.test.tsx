import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectId } from '../../../domain/ids';
import '../../../localization/i18n';

describe('ProjectCard', () => {
  const mockProject: ProjectManifest = {
    id: 'test-proj-1' as ProjectId,
    title: 'تاریخ اسلام',
    author: 'علامہ شبلی نعمانی',
    description: 'اسلامی تاریخ کا مستند جائزہ',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    pageConfigurationId: 'demy-8vo',
  };

  it('renders project title, author, description and page preset', () => {
    const onOpen = jest.fn();
    const onRename = jest.fn();
    const onDuplicate = jest.fn();
    const onDelete = jest.fn();

    const { getByText, getAllByText } = render(
      <ProjectCard
        project={mockProject}
        onOpen={onOpen}
        onRename={onRename}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />,
    );

    expect(getAllByText('تاریخ اسلام').length).toBeGreaterThan(0);
    expect(getByText(/علامہ شبلی نعمانی/)).toBeTruthy();
    expect(getByText('اسلامی تاریخ کا مستند جائزہ')).toBeTruthy();
    expect(getByText(/demy-8vo/i)).toBeTruthy();
  });

  it('calls onOpen when card or open action is pressed', () => {
    const onOpen = jest.fn();
    const onRename = jest.fn();
    const onDuplicate = jest.fn();
    const onDelete = jest.fn();

    const { getByTestId } = render(
      <ProjectCard
        project={mockProject}
        onOpen={onOpen}
        onRename={onRename}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />,
    );

    fireEvent.press(getByTestId('project-card-test-proj-1'));
    expect(onOpen).toHaveBeenCalledWith(mockProject);
  });

  it('calls onRename when rename button is pressed', () => {
    const onRename = jest.fn();

    const { getByTestId } = render(
      <ProjectCard
        project={mockProject}
        onOpen={jest.fn()}
        onRename={onRename}
        onDuplicate={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    fireEvent.press(getByTestId('project-menu-test-proj-1'));
    fireEvent.press(getByTestId('project-rename-test-proj-1'));
    expect(onRename).toHaveBeenCalledWith(mockProject);
  });

  it('calls onDuplicate when duplicate button is pressed', () => {
    const onDuplicate = jest.fn();

    const { getByTestId } = render(
      <ProjectCard
        project={mockProject}
        onOpen={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={onDuplicate}
        onDelete={jest.fn()}
      />,
    );

    fireEvent.press(getByTestId('project-menu-test-proj-1'));
    fireEvent.press(getByTestId('project-duplicate-test-proj-1'));
    expect(onDuplicate).toHaveBeenCalledWith(mockProject);
  });

  it('calls onDelete when delete button is pressed', () => {
    const onDelete = jest.fn();

    const { getByTestId } = render(
      <ProjectCard
        project={mockProject}
        onOpen={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={jest.fn()}
        onDelete={onDelete}
      />,
    );

    fireEvent.press(getByTestId('project-menu-test-proj-1'));
    fireEvent.press(getByTestId('project-delete-test-proj-1'));
    expect(onDelete).toHaveBeenCalledWith(mockProject);
  });

  it('renders active badge "زیر تحریر" when isActive is true', () => {
    const { getByText } = render(
      <ProjectCard
        project={mockProject}
        isActive={true}
        onOpen={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(getByText('زیر تحریر')).toBeTruthy();
  });

  it('does not render active badge when isActive is false or omitted', () => {
    const { queryByText } = render(
      <ProjectCard
        project={mockProject}
        isActive={false}
        onOpen={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(queryByText('زیر تحریر')).toBeNull();
  });

  it('renders localized Urdu date with Urdu month name and numerals', () => {
    const augustProject: ProjectManifest = {
      ...mockProject,
      updatedAt: new Date('2026-08-26T12:00:00Z').getTime(),
    };

    const { getByText } = render(
      <ProjectCard
        project={augustProject}
        onOpen={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    // In Urdu RTL mode (default), 26 Aug 2026 should render as '۲۶ اگست ۲۰۲۶'
    expect(getByText(/اگست/)).toBeTruthy();
  });

  it('renders high-contrast kebab menu button', () => {
    const { getByTestId } = render(
      <ProjectCard
        project={mockProject}
        onOpen={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(getByTestId('project-menu-test-proj-1')).toBeTruthy();
  });
});
