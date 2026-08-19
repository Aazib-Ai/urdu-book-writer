import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { ProjectId } from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectService, CreateProjectInput } from '../services/project-service';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
} from '../../../domain/repositories';
import { SQLiteProjectRepository } from '../../../infrastructure/persistence/project-repository';
import { SQLiteOutlineRepository } from '../../../infrastructure/persistence/outline-repository';
import { SQLiteContentRepository } from '../../../infrastructure/persistence/content-repository';
import { SQLitePageConfigRepository } from '../../../infrastructure/persistence/page-config-repository';
import { SQLiteStyleRepository } from '../../../infrastructure/persistence/style-repository';
import { getDatabase } from '../../../infrastructure/persistence/database';
import { initSchema } from '../../../infrastructure/persistence/schema';

export interface ProjectContextValue {
  projects: ProjectManifest[];
  activeProjectId: ProjectId | null;
  activeProject: ProjectManifest | null;
  isLoading: boolean;
  error: string | null;
  loadProjects: () => Promise<void>;
  setActiveProjectId: (id: ProjectId | null) => void;
  createProject: (input: CreateProjectInput) => Promise<ProjectManifest>;
  renameProject: (id: ProjectId, newTitle: string) => Promise<ProjectManifest>;
  duplicateProject: (id: ProjectId) => Promise<ProjectManifest>;
  deleteProject: (id: ProjectId) => Promise<void>;
  projectService: ProjectService;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export interface ProjectProviderProps {
  children: React.ReactNode;
  projectService?: ProjectService;
}

export const ProjectProvider: React.FC<ProjectProviderProps> = ({
  children,
  projectService: customService,
}) => {
  const [projects, setProjects] = useState<ProjectManifest[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<ProjectId | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const projectService = useMemo(() => {
    if (customService) return customService;

    try {
      const db = getDatabase();
      // Ensure schema is created
      initSchema(db).catch((e) => {
        console.error('Schema initialization error:', e);
      });

      const projectRepo = new SQLiteProjectRepository(db);
      const outlineRepo = new SQLiteOutlineRepository(db);
      const contentRepo = new SQLiteContentRepository(db);
      const pageConfigRepo = new SQLitePageConfigRepository(db);
      const styleRepo = new SQLiteStyleRepository(db);

      return new ProjectService(projectRepo, outlineRepo, contentRepo, pageConfigRepo, styleRepo);
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('Failed to initialize default database service:', err);
      }
      // Return fallback dummy
      const dummyProjectRepo: ProjectRepository = {
        create: async () => {},
        findById: async () => null,
        findAll: async () => [],
        update: async () => {},
        delete: async () => {},
      };
      const dummyOutlineRepo: OutlineRepository = {
        loadTree: async () => [],
        saveTree: async () => {},
      };
      const dummyContentRepo: ContentRepository = {
        loadDocument: async () => null,
        saveDocument: async () => {},
      };
      return new ProjectService(dummyProjectRepo, dummyOutlineRepo, dummyContentRepo);
    }
  }, [customService]);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!customService) {
        try {
          const db = getDatabase();
          await initSchema(db);
        } catch (dbErr) {
          console.warn('Database initialization skipped:', dbErr);
        }
      }
      const list = await projectService.listProjects();
      setProjects(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [projectService, customService]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const createProject = useCallback(
    async (input: CreateProjectInput): Promise<ProjectManifest> => {
      const created = await projectService.createProject(input);
      await loadProjects();
      setActiveProjectId(created.id);
      return created;
    },
    [projectService, loadProjects],
  );

  const renameProject = useCallback(
    async (id: ProjectId, newTitle: string): Promise<ProjectManifest> => {
      const updated = await projectService.renameProject(id, newTitle);
      await loadProjects();
      return updated;
    },
    [projectService, loadProjects],
  );

  const duplicateProject = useCallback(
    async (id: ProjectId): Promise<ProjectManifest> => {
      const duplicated = await projectService.duplicateProject(id);
      await loadProjects();
      return duplicated;
    },
    [projectService, loadProjects],
  );

  const deleteProject = useCallback(
    async (id: ProjectId): Promise<void> => {
      await projectService.deleteProject(id);
      if (activeProjectId === id) {
        setActiveProjectId(null);
      }
      await loadProjects();
    },
    [projectService, activeProjectId, loadProjects],
  );

  const activeProject = useMemo(() => {
    if (!activeProjectId) return null;
    return projects.find((p) => p.id === activeProjectId) ?? null;
  }, [projects, activeProjectId]);

  const value = useMemo<ProjectContextValue>(
    () => ({
      projects,
      activeProjectId,
      activeProject,
      isLoading,
      error,
      loadProjects,
      setActiveProjectId,
      createProject,
      renameProject,
      duplicateProject,
      deleteProject,
      projectService,
    }),
    [
      projects,
      activeProjectId,
      activeProject,
      isLoading,
      error,
      loadProjects,
      createProject,
      renameProject,
      duplicateProject,
      deleteProject,
      projectService,
    ],
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};

export function useProjects(): ProjectContextValue {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return ctx;
}
