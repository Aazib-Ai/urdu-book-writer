import {
  ProjectId,
  NodeId,
  BlockId,
  RevisionNumber,
  StyleId,
  generateId,
} from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { OutlineNode } from '../../../domain/outline';
import { ContentDocument } from '../../../domain/content';
import {
  ProjectRepository,
  OutlineRepository,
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
  initialFrontMatterTitle?: string;
  initialChapterTitle?: string;
}

export class ProjectService {
  constructor(
    public projectRepo: ProjectRepository,
    public outlineRepo: OutlineRepository,
    public contentRepo: ContentRepository,
    public pageConfigRepo?: PageConfigRepository,
    public styleRepo?: StyleRepository,
  ) {}

  /**
   * Creates a new project with validated defaults, initial outline, and content.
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

    // 1. Initial outline nodes
    const frontMatterNodeId = generateId<NodeId>();
    const frontMatterNode: OutlineNode = {
      id: frontMatterNodeId,
      type: 'frontMatter',
      title: input.initialFrontMatterTitle ?? 'پیش لفظ و انتساب',
      children: [],
      includeInExport: true,
    };

    const chapter1NodeId = generateId<NodeId>();
    const chapter1Node: OutlineNode = {
      id: chapter1NodeId,
      type: 'chapter',
      title: input.initialChapterTitle ?? 'پہلا باب',
      children: [],
      includeInExport: true,
    };

    const starterTree: OutlineNode[] = [frontMatterNode, chapter1Node];

    // 2. Initial content documents
    const frontMatterDoc: ContentDocument = {
      id: generateId(),
      nodeId: frontMatterNodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: generateId<BlockId>(),
          textRun: { text: '', spans: [] },
        },
      ],
    };

    const chapter1Doc: ContentDocument = {
      id: generateId(),
      nodeId: chapter1NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: generateId<BlockId>(),
          textRun: { text: '', spans: [] },
        },
      ],
    };

    // 3. Persist everything (Parent project first for foreign key integrity)
    await this.projectRepo.create(manifest);

    if (this.pageConfigRepo) {
      await this.pageConfigRepo.save(projectId, pagePreset.config);
    }

    if (this.styleRepo) {
      await this.styleRepo.saveStyleSheet(projectId, themePreset.styleSheet);
    }

    await this.outlineRepo.saveTree(projectId, starterTree);
    await this.contentRepo.saveDocument(frontMatterDoc);
    await this.contentRepo.saveDocument(chapter1Doc);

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
    const sourceOutline = await this.outlineRepo.loadTree(projectId);

    // Map old NodeId -> new NodeId
    const nodeIdMap = new Map<string, NodeId>();
    for (const node of sourceOutline) {
      nodeIdMap.set(node.id as string, generateId<NodeId>());
    }

    // Build duplicated outline nodes
    const duplicatedOutline: OutlineNode[] = sourceOutline.map((node) => {
      const newNodeId = nodeIdMap.get(node.id as string)!;
      const newParentId = node.parentId ? nodeIdMap.get(node.parentId as string) : undefined;
      const newChildren = node.children
        .map((childId) => nodeIdMap.get(childId as string))
        .filter((id): id is NodeId => id !== undefined);

      return {
        ...node,
        id: newNodeId,
        parentId: newParentId,
        children: newChildren,
      };
    });

    // Load & duplicate content documents
    const duplicatedDocuments: ContentDocument[] = [];
    for (const node of sourceOutline) {
      const oldDoc = await this.contentRepo.loadDocument(node.id);
      if (oldDoc) {
        const newNodeId = nodeIdMap.get(node.id as string)!;
        duplicatedDocuments.push({
          id: generateId(),
          nodeId: newNodeId,
          revision: 1 as RevisionNumber,
          blocks: JSON.parse(JSON.stringify(oldDoc.blocks)),
        });
      }
    }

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

    // Save outline & docs
    await this.outlineRepo.saveTree(newProjectId, duplicatedOutline);
    for (const doc of duplicatedDocuments) {
      await this.contentRepo.saveDocument(doc);
    }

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
