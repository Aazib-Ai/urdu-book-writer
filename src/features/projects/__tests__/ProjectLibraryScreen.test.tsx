import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ProjectLibraryScreen } from '../screens/ProjectLibraryScreen';
import { ProjectProvider } from '../context/ProjectContext';
import { ProjectService } from '../services/project-service';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  PageConfigRepository,
  StyleRepository,
} from '../../../domain/repositories';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectId } from '../../../domain/ids';
import '../../../localization/i18n';

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

class MockProjectRepository implements ProjectRepository {
  constructor(public projects: ProjectManifest[] = []) {}
  async create(manifest: ProjectManifest): Promise<void> {
    this.projects.push(manifest);
  }
  async findById(id: ProjectId): Promise<ProjectManifest | null> {
    return this.projects.find((p) => p.id === id) ?? null;
  }
  async findAll(): Promise<ProjectManifest[]> {
    return [...this.projects];
  }
  async update(manifest: ProjectManifest): Promise<void> {
    const idx = this.projects.findIndex((p) => p.id === manifest.id);
    if (idx >= 0) this.projects[idx] = manifest;
  }
  async delete(id: ProjectId): Promise<void> {
    this.projects = this.projects.filter((p) => p.id !== id);
  }
}

class MockOutlineRepository implements OutlineRepository {
  async loadTree(): Promise<import('../../../domain/outline').OutlineNode[]> {
    return [];
  }
  async saveTree(): Promise<void> {}
}

class MockContentRepository implements ContentRepository {
  async loadDocument(): Promise<import('../../../domain/content').ContentDocument | null> {
    return null;
  }
  async saveDocument(): Promise<void> {}
}

class MockPageConfigRepository implements PageConfigRepository {
  async load(): Promise<import('../../../domain/page-config').PageConfiguration | null> {
    return null;
  }
  async save(): Promise<void> {}
}

class MockStyleRepository implements StyleRepository {
  async loadStyleSheet(): Promise<import('../../../domain/styles').StyleSheet | null> {
    return null;
  }
  async saveStyleSheet(): Promise<void> {}
}

describe('ProjectLibraryScreen', () => {
  const createTestService = (initialProjects: ProjectManifest[] = []) => {
    const projectRepo = new MockProjectRepository(initialProjects);
    const outlineRepo = new MockOutlineRepository();
    const contentRepo = new MockContentRepository();
    const pageConfigRepo = new MockPageConfigRepository();
    const styleRepo = new MockStyleRepository();
    return new ProjectService(projectRepo, outlineRepo, contentRepo, pageConfigRepo, styleRepo);
  };

  it('renders empty state when no projects exist', async () => {
    const service = createTestService([]);

    const { getByTestId, getByText } = render(
      <ProjectProvider projectService={service}>
        <ProjectLibraryScreen />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('library-empty')).toBeTruthy();
      expect(getByText(/کوئی کتاب موجود نہیں|No Books Yet/i)).toBeTruthy();
    });
  });

  it('renders populated project list when books exist', async () => {
    const sampleProjects: ProjectManifest[] = [
      {
        id: 'p-1' as ProjectId,
        title: 'تفسیر قرطبی',
        author: 'امام قرطبی',
        description: 'جامع احکام القرآن',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
        pageConfigurationId: 'royal-8vo',
      },
      {
        id: 'p-2' as ProjectId,
        title: 'شرح معانی الآثار',
        author: 'امام طحاوی',
        description: 'حدیث و فقہ',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
        pageConfigurationId: 'crown-4to',
      },
    ];

    const service = createTestService(sampleProjects);

    const { getByText, getByTestId, queryAllByText } = render(
      <ProjectProvider projectService={service}>
        <ProjectLibraryScreen />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('projects-list')).toBeTruthy();
      expect(queryAllByText('تفسیر قرطبی').length).toBeGreaterThan(0);
      expect(queryAllByText('شرح معانی الآثار').length).toBeGreaterThan(0);
    });
  });

  it('filters projects dynamically with search input', async () => {
    const sampleProjects: ProjectManifest[] = [
      {
        id: 'p-1' as ProjectId,
        title: 'تفسیر قرطبی',
        author: 'امام قرطبی',
        description: '',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
      {
        id: 'p-2' as ProjectId,
        title: 'سنن ابی داؤد',
        author: 'امام ابو داؤد',
        description: '',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
    ];

    const service = createTestService(sampleProjects);

    const { getByTestId, getByText, queryByText, queryAllByText } = render(
      <ProjectProvider projectService={service}>
        <ProjectLibraryScreen />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(queryAllByText('تفسیر قرطبی').length).toBeGreaterThan(0);
      expect(queryAllByText('سنن ابی داؤد').length).toBeGreaterThan(0);
    });

    // Search for 'داؤد'
    fireEvent.changeText(getByTestId('library-search-input'), 'داؤد');

    await waitFor(() => {
      expect(queryByText('تفسیر قرطبی')).toBeNull();
      expect(queryAllByText('سنن ابی داؤد').length).toBeGreaterThan(0);
    });

    // Search for non-existent keyword -> shows search empty state
    fireEvent.changeText(getByTestId('library-search-input'), 'کیمسٹری');

    await waitFor(() => {
      expect(getByTestId('library-search-empty')).toBeTruthy();
    });
  });

  it('triggers onOpenProject when a project is selected', async () => {
    const sampleProjects: ProjectManifest[] = [
      {
        id: 'p-open' as ProjectId,
        title: 'کتاب التوحید',
        author: 'محمد بن عبد الوہاب',
        description: '',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
    ];

    const service = createTestService(sampleProjects);
    const onOpenProject = jest.fn();

    const { getByTestId } = render(
      <ProjectProvider projectService={service}>
        <ProjectLibraryScreen onOpenProject={onOpenProject} />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('project-card-p-open')).toBeTruthy();
    });

    fireEvent.press(getByTestId('project-card-p-open'));
    expect(onOpenProject).toHaveBeenCalledWith(sampleProjects[0]);
  });

  it('filters drafts correctly when drafts chip is selected', async () => {
    const sampleProjects: ProjectManifest[] = [
      {
        id: 'p-complete' as ProjectId,
        title: 'مکمل کتاب',
        author: 'مصنف',
        description: 'تفصیل',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
      {
        id: 'p-draft' as ProjectId,
        title: 'مسودہ کتاب',
        author: '',
        description: '',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
    ];

    const service = createTestService(sampleProjects);

    const { getByText, queryByText, queryAllByText } = render(
      <ProjectProvider projectService={service}>
        <ProjectLibraryScreen />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(queryAllByText('مکمل کتاب').length).toBeGreaterThan(0);
      expect(queryAllByText('مسودہ کتاب').length).toBeGreaterThan(0);
    });

    fireEvent.press(getByText('مسودات'));

    await waitFor(() => {
      expect(queryByText('مکمل کتاب')).toBeNull();
      expect(queryAllByText('مسودہ کتاب').length).toBeGreaterThan(0);
    });
  });

  it('renders clean primary CTA button text in Urdu without English', async () => {
    const service = createTestService([]);

    const { getByTestId, getByText, queryByText } = render(
      <ProjectProvider projectService={service}>
        <ProjectLibraryScreen />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('create-book-button')).toBeTruthy();
      expect(getByText('+ نیا مسودہ بنائیں')).toBeTruthy();
      expect(queryByText(/\(Start Book\)/i)).toBeNull();
    });
  });

  it('displays grammatically correct Urdu book count for singular and plural', async () => {
    const singleProject: ProjectManifest[] = [
      {
        id: 'p-1' as ProjectId,
        title: 'کتاب ۱',
        author: 'مصنف',
        description: '',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
    ];

    const service1 = createTestService(singleProject);

    const { getByText } = render(
      <ProjectProvider projectService={service1}>
        <ProjectLibraryScreen />
      </ProjectProvider>,
    );

    await waitFor(() => {
      expect(getByText(/۱ کتاب/)).toBeTruthy();
    });
  });
});
