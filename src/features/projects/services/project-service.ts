import {
  ProjectId,
  NodeId,
  BlockId,
  RevisionNumber,
  StyleId,
  generateId,
} from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ContentDocument } from '../../../domain/content';
import {
  ProjectRepository,
  ContentRepository,
  PageConfigRepository,
  StyleRepository,
} from '../../../domain/repositories';
import { PagePresetId, getPagePresetById } from '../../../domain/page-presets';
import { TypographyThemeId, getTypographyThemeById } from '../../../domain/typography-presets';
import { matchesSearchQuery } from '../../../domain/search/text-search';

export interface CreateProjectInput {
  title: string;
  author?: string;
  description?: string;
  locale?: string;
  pageSizePresetId?: PagePresetId;
  typographyThemeId?: TypographyThemeId;
  initialChapterTitle?: string;
}

export class ProjectService {
  constructor(
    public projectRepo: ProjectRepository,
    public contentRepo: ContentRepository,
    public pageConfigRepo?: PageConfigRepository,
    public styleRepo?: StyleRepository,
  ) {}

  /**
   * Creates a new project with validated defaults and initial unified document.
   */
  async createProject(input: CreateProjectInput): Promise<ProjectManifest> {
    const title = (input.title ?? '').trim();
    if (!title) {
      throw new Error('Project title cannot be empty');
    }

    const projectId = generateId<ProjectId>();
    const pageSizePresetId = input.pageSizePresetId ?? 'demy-8vo';
    const typographyThemeId = input.typographyThemeId ?? 'classic-nastaliq';

    const pagePreset = getPagePresetById(pageSizePresetId);
    const themePreset = getTypographyThemeById(typographyThemeId);

    const manifest: ProjectManifest = {
      id: projectId,
      title,
      author: (input.author ?? '').trim(),
      description: (input.description ?? '').trim(),
      locale: input.locale ?? 'ur',
      schemaVersion: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      styleSheetId: themePreset.styleSheet.id as StyleId,
      pageConfigurationId: pageSizePresetId,
    };

    // Initial content document for the book
    const initialDoc: ContentDocument = {
      id: generateId(),
      nodeId: projectId as unknown as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Heading',
          id: generateId<BlockId>(),
          level: 1,
          textRun: { text: input.initialChapterTitle ?? 'پہلا باب', spans: [] },
        },
        {
          type: 'Paragraph',
          id: generateId<BlockId>(),
          textRun: { text: '', spans: [] },
        },
      ],
    };

    // Persist parent project first for foreign key integrity
    await this.projectRepo.create(manifest);

    if (this.pageConfigRepo) {
      await this.pageConfigRepo.save(projectId, pagePreset.config);
    }

    if (this.styleRepo) {
      await this.styleRepo.saveStyleSheet(projectId, themePreset.styleSheet);
    }

    await this.contentRepo.saveDocument(initialDoc);

    return manifest;
  }

  /**
   * Lists all projects ordered by updatedAt DESC.
   */
  async listProjects(): Promise<ProjectManifest[]> {
    return this.projectRepo.findAll();
  }

  /**
   * Renames a project with validation.
   */
  async renameProject(projectId: ProjectId, newTitle: string): Promise<ProjectManifest> {
    const trimmed = (newTitle ?? '').trim();
    if (!trimmed) {
      throw new Error('Project title cannot be empty');
    }

    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }

    const updated: ProjectManifest = {
      ...project,
      title: trimmed,
      updatedAt: Date.now(),
    };

    await this.projectRepo.update(updated);
    return updated;
  }

  /**
   * Duplicates a project transactionally with completely new IDs for all entities.
   */
  async duplicateProject(projectId: ProjectId, copySuffix = ' (نقل)'): Promise<ProjectManifest> {
    const sourceProject = await this.projectRepo.findById(projectId);
    if (!sourceProject) {
      throw new Error(`Source project ${projectId} not found`);
    }

    const newProjectId = generateId<ProjectId>();

    // Load & duplicate content document
    const sourceDoc = await this.contentRepo.loadDocument(projectId as unknown as NodeId);
    const duplicatedDoc: ContentDocument = {
      id: generateId(),
      nodeId: newProjectId as unknown as NodeId,
      revision: 1 as RevisionNumber,
      blocks: sourceDoc ? JSON.parse(JSON.stringify(sourceDoc.blocks)) : [],
    };

    // Build duplicated manifest
    const duplicatedManifest: ProjectManifest = {
      ...sourceProject,
      id: newProjectId,
      title: `${sourceProject.title}${copySuffix}`,
      styleSheetId: sourceProject.styleSheetId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Save parent project first for FK constraints
    await this.projectRepo.create(duplicatedManifest);

    // Duplicate page configuration
    if (this.pageConfigRepo) {
      const sourceConfig = await this.pageConfigRepo.load(projectId);
      if (sourceConfig) {
        await this.pageConfigRepo.save(newProjectId, JSON.parse(JSON.stringify(sourceConfig)));
      }
    }

    // Duplicate style sheet
    if (this.styleRepo) {
      const sourceStyle = await this.styleRepo.loadStyleSheet(projectId);
      if (sourceStyle) {
        const duplicatedStyle = {
          id: `style-${newProjectId}`,
          styles: JSON.parse(JSON.stringify(sourceStyle.styles)),
        };
        duplicatedManifest.styleSheetId = duplicatedStyle.id as StyleId;
        await this.styleRepo.saveStyleSheet(newProjectId, duplicatedStyle);
        await this.projectRepo.update(duplicatedManifest);
      }
    }

    await this.contentRepo.saveDocument(duplicatedDoc);

    return duplicatedManifest;
  }

  /**
   * Deletes a project. Foreign key CASCADE removes associated rows in database.
   */
  async deleteProject(projectId: ProjectId): Promise<void> {
    await this.projectRepo.delete(projectId);
  }

  /**
   * Filters projects matching search query in title or author.
   */
  filterProjects(projects: ProjectManifest[], query: string): ProjectManifest[] {
    if (!query.trim()) return projects;
    return projects.filter(
      (p) => matchesSearchQuery(p.title, query) || matchesSearchQuery(p.author, query),
    );
  }
}
