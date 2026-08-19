import { ProjectId, NodeId, AssetId } from '../ids';
import { ProjectManifest } from '../project-manifest';
import { OutlineNode } from '../outline';
import { ContentDocument } from '../content';
import { StyleSheet } from '../styles';
import { PageConfiguration } from '../page-config';
import { AssetEntry } from '../assets';

export interface ProjectRepository {
  create(manifest: ProjectManifest): Promise<void>;
  findById(id: ProjectId): Promise<ProjectManifest | null>;
  findAll(): Promise<ProjectManifest[]>;
  update(manifest: ProjectManifest): Promise<void>;
  delete(id: ProjectId): Promise<void>;
}

export interface OutlineRepository {
  loadTree(projectId: ProjectId): Promise<OutlineNode[]>;
  saveTree(projectId: ProjectId, nodes: OutlineNode[]): Promise<void>;
}

export interface ContentRepository {
  loadDocument(nodeId: NodeId): Promise<ContentDocument | null>;
  saveDocument(document: ContentDocument): Promise<void>;
}

export interface StyleRepository {
  loadStyleSheet(projectId: ProjectId): Promise<StyleSheet | null>;
  saveStyleSheet(projectId: ProjectId, styleSheet: StyleSheet): Promise<void>;
}

export interface PageConfigRepository {
  load(projectId: ProjectId): Promise<PageConfiguration | null>;
  save(projectId: ProjectId, config: PageConfiguration): Promise<void>;
}

export interface AssetRepository {
  register(projectId: ProjectId, asset: AssetEntry): Promise<void>;
  remove(projectId: ProjectId, id: AssetId): Promise<void>;
  findById(projectId: ProjectId, id: AssetId): Promise<AssetEntry | null>;
  findByChecksum(projectId: ProjectId, checksum: string): Promise<AssetEntry | null>;
  listByProject(projectId: ProjectId): Promise<AssetEntry[]>;
}
