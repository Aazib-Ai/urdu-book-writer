import { ProjectId, StyleId } from './ids';

export interface ProjectManifest {
  id: ProjectId;
  title: string;
  author: string;
  description: string;
  locale: string;
  schemaVersion: number;
  createdAt: number;
  updatedAt: number;
  styleSheetId?: StyleId;
  pageConfigurationId?: string;
  unknownFields?: Record<string, unknown>;
}

export function createProjectManifest(
  id: ProjectId,
  title: string,
  author: string,
): ProjectManifest {
  return {
    id,
    title,
    author,
    description: '',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}
