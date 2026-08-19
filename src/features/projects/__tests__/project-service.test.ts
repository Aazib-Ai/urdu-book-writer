import { ProjectService } from '../services/project-service';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  PageConfigRepository,
  StyleRepository,
} from '../../../domain/repositories';
import { ProjectManifest } from '../../../domain/project-manifest';
import { OutlineNode } from '../../../domain/outline';
import { ContentDocument } from '../../../domain/content';
import { PageConfiguration } from '../../../domain/page-config';
import { StyleSheet } from '../../../domain/styles';
import { ProjectId, NodeId } from '../../../domain/ids';

class InMemoryProjectRepository implements ProjectRepository {
  public projects = new Map<string, ProjectManifest>();

  async create(manifest: ProjectManifest): Promise<void> {
    this.projects.set(manifest.id as string, { ...manifest });
  }
  async findById(id: ProjectId): Promise<ProjectManifest | null> {
    const found = this.projects.get(id as string);
    return found ? { ...found } : null;
  }
  async findAll(): Promise<ProjectManifest[]> {
    return Array.from(this.projects.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  async update(manifest: ProjectManifest): Promise<void> {
    if (!this.projects.has(manifest.id as string)) {
      throw new Error('Not found');
    }
    this.projects.set(manifest.id as string, { ...manifest });
  }
  async delete(id: ProjectId): Promise<void> {
    this.projects.delete(id as string);
  }
}

class InMemoryOutlineRepository implements OutlineRepository {
  public trees = new Map<string, OutlineNode[]>();

  async loadTree(projectId: ProjectId): Promise<OutlineNode[]> {
    const tree = this.trees.get(projectId as string) ?? [];
    return JSON.parse(JSON.stringify(tree));
  }
  async saveTree(projectId: ProjectId, nodes: OutlineNode[]): Promise<void> {
    this.trees.set(projectId as string, JSON.parse(JSON.stringify(nodes)));
  }
}

class InMemoryContentRepository implements ContentRepository {
  public docs = new Map<string, ContentDocument>();

  async loadDocument(nodeId: NodeId): Promise<ContentDocument | null> {
    const doc = this.docs.get(nodeId as string);
    return doc ? JSON.parse(JSON.stringify(doc)) : null;
  }
  async saveDocument(document: ContentDocument): Promise<void> {
    this.docs.set(document.nodeId as string, JSON.parse(JSON.stringify(document)));
  }
}

class InMemoryPageConfigRepository implements PageConfigRepository {
  public configs = new Map<string, PageConfiguration>();

  async load(projectId: ProjectId): Promise<PageConfiguration | null> {
    const config = this.configs.get(projectId as string);
    return config ? JSON.parse(JSON.stringify(config)) : null;
  }
  async save(projectId: ProjectId, config: PageConfiguration): Promise<void> {
    this.configs.set(projectId as string, JSON.parse(JSON.stringify(config)));
  }
}

class InMemoryStyleRepository implements StyleRepository {
  public styles = new Map<string, StyleSheet>();

  async loadStyleSheet(projectId: ProjectId): Promise<StyleSheet | null> {
    const style = this.styles.get(projectId as string);
    return style ? JSON.parse(JSON.stringify(style)) : null;
  }
  async saveStyleSheet(projectId: ProjectId, styleSheet: StyleSheet): Promise<void> {
    this.styles.set(projectId as string, JSON.parse(JSON.stringify(styleSheet)));
  }
}

describe('ProjectService', () => {
  let projectRepo: InMemoryProjectRepository;
  let outlineRepo: InMemoryOutlineRepository;
  let contentRepo: InMemoryContentRepository;
  let pageConfigRepo: InMemoryPageConfigRepository;
  let styleRepo: InMemoryStyleRepository;
  let service: ProjectService;

  beforeEach(() => {
    projectRepo = new InMemoryProjectRepository();
    outlineRepo = new InMemoryOutlineRepository();
    contentRepo = new InMemoryContentRepository();
    pageConfigRepo = new InMemoryPageConfigRepository();
    styleRepo = new InMemoryStyleRepository();
    service = new ProjectService(projectRepo, outlineRepo, contentRepo, pageConfigRepo, styleRepo);
  });

  describe('createProject', () => {
    it('throws an error if title is empty or whitespace only', async () => {
      await expect(service.createProject({ title: '' })).rejects.toThrow(
        'Project title cannot be empty',
      );
      await expect(service.createProject({ title: '   ' })).rejects.toThrow(
        'Project title cannot be empty',
      );
    });

    it('creates a project with initial outline and starter documents', async () => {
      const manifest = await service.createProject({
        title: 'درس نظامی کی تاریخ',
        author: 'مولانا احمد',
        description: 'ایک علمی و تاریخی کتاب',
        pageSizePresetId: 'crown-4to',
        typographyThemeId: 'scholarly-naskh',
      });

      expect(manifest.id).toBeDefined();
      expect(manifest.title).toBe('درس نظامی کی تاریخ');
      expect(manifest.author).toBe('مولانا احمد');
      expect(manifest.pageConfigurationId).toBe('crown-4to');

      // Verify outline
      const outline = await outlineRepo.loadTree(manifest.id);
      expect(outline).toHaveLength(2);
      expect(outline[0]?.type).toBe('frontMatter');
      expect(outline[1]?.type).toBe('chapter');

      // Verify content docs
      const frontMatterDoc = await contentRepo.loadDocument(outline[0]!.id);
      const chapterDoc = await contentRepo.loadDocument(outline[1]!.id);
      expect(frontMatterDoc).not.toBeNull();
      expect(chapterDoc).not.toBeNull();

      // Verify page config and styles
      const pageConfig = await pageConfigRepo.load(manifest.id);
      expect(pageConfig).not.toBeNull();
      const styleSheet = await styleRepo.loadStyleSheet(manifest.id);
      expect(styleSheet).not.toBeNull();
    });
  });

  describe('renameProject', () => {
    it('renames an existing project with trimmed title', async () => {
      const manifest = await service.createProject({ title: 'پرانا عنوان' });
      const updated = await service.renameProject(manifest.id, '  نیا عنوان  ');

      expect(updated.title).toBe('نیا عنوان');
      const fetched = await projectRepo.findById(manifest.id);
      expect(fetched?.title).toBe('نیا عنوان');
    });

    it('throws when new title is empty', async () => {
      const manifest = await service.createProject({ title: 'کتاب' });
      await expect(service.renameProject(manifest.id, '')).rejects.toThrow(
        'Project title cannot be empty',
      );
    });

    it('throws when project does not exist', async () => {
      await expect(service.renameProject('non-existent' as ProjectId, 'نام')).rejects.toThrow(
        'not found',
      );
    });
  });

  describe('duplicateProject', () => {
    it('creates a deep copy with completely separate entity identities', async () => {
      const source = await service.createProject({
        title: 'اصول فقہ',
        author: 'علامہ شامی',
        pageSizePresetId: 'demy-8vo',
        typographyThemeId: 'classic-nastaliq',
      });

      const sourceOutline = await outlineRepo.loadTree(source.id);
      const sourceChapterId = sourceOutline[1]!.id;

      const duplicated = await service.duplicateProject(source.id);

      expect(duplicated.id).not.toBe(source.id);
      expect(duplicated.title).toBe('اصول فقہ (نقل)');
      expect(duplicated.author).toBe('علامہ شامی');

      const duplicatedOutline = await outlineRepo.loadTree(duplicated.id);
      expect(duplicatedOutline).toHaveLength(sourceOutline.length);

      // Verify none of the outline node IDs are shared
      const sourceNodeIds = sourceOutline.map((n) => n.id);
      const duplicatedNodeIds = duplicatedOutline.map((n) => n.id);
      for (const dupId of duplicatedNodeIds) {
        expect(sourceNodeIds).not.toContain(dupId);
      }

      // Verify content documents exist under the new IDs
      const dupChapterId = duplicatedOutline[1]!.id;
      const dupDoc = await contentRepo.loadDocument(dupChapterId);
      expect(dupDoc).not.toBeNull();
      expect(dupDoc?.nodeId).toBe(dupChapterId);
      expect(dupDoc?.nodeId).not.toBe(sourceChapterId);
    });
  });

  describe('deleteProject', () => {
    it('deletes the project from repository', async () => {
      const manifest = await service.createProject({ title: 'حذف کے لیے کتاب' });
      await service.deleteProject(manifest.id);

      const found = await projectRepo.findById(manifest.id);
      expect(found).toBeNull();
    });
  });

  describe('filterProjects', () => {
    it('filters projects based on title and author with Urdu and diacritics support', async () => {
      const p1 = await service.createProject({ title: 'صحیح البخاری', author: 'امام بخاری' });
      const p2 = await service.createProject({ title: 'صحیح مسلم', author: 'امام مسلم' });
      const p3 = await service.createProject({ title: 'سنن ترمذی', author: 'امام ترمذی' });

      const all = [p1, p2, p3];

      const resultBukhari = service.filterProjects(all, 'بخاری');
      expect(resultBukhari).toHaveLength(1);
      expect(resultBukhari[0]?.title).toBe('صحیح البخاری');

      const resultSahih = service.filterProjects(all, 'صحیح');
      expect(resultSahih).toHaveLength(2);

      const resultEmpty = service.filterProjects(all, '');
      expect(resultEmpty).toHaveLength(3);
    });
  });
});
