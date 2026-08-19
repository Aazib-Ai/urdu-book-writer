import { SQLiteDatabase } from 'expo-sqlite';
import { ContentRepository } from '../../domain/repositories';
import { NodeId } from '../../domain/ids';
import { ContentDocument } from '../../domain/content';

export class SQLiteContentRepository implements ContentRepository {
  constructor(private db: SQLiteDatabase) {}

  async loadDocument(nodeId: NodeId): Promise<ContentDocument | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM content_documents WHERE node_id = ?',
      [nodeId as string],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  async saveDocument(document: ContentDocument): Promise<void> {
    // Optimistic concurrency control
    const existing = await this.db.getFirstAsync<{ revision: number }>(
      'SELECT revision FROM content_documents WHERE id = ?',
      [document.id],
    );

    if (existing) {
      if (existing.revision >= document.revision) {
        throw new Error(
          `Conflict: document revision ${document.revision} is not greater than existing ${existing.revision}`,
        );
      }
      await this.db.runAsync(
        'UPDATE content_documents SET revision = ?, data_json = ? WHERE id = ?',
        [document.revision, JSON.stringify(document), document.id],
      );
    } else {
      // Need projectId from context somehow, let's assume it's part of Document or passed
      // For now, extract from document or use a placeholder if not present.
      // Wait, ContentDocument does not have projectId. We need to fetch it via node_id
      const nodeRow = await this.db.getFirstAsync<{ project_id: string }>(
        'SELECT project_id FROM outline_nodes WHERE id = ?',
        [document.nodeId as string],
      );
      if (!nodeRow) throw new Error(`Outline node ${document.nodeId} not found`);

      await this.db.runAsync(
        `INSERT INTO content_documents (id, node_id, project_id, revision, data_json) 
                 VALUES (?, ?, ?, ?, ?)`,
        [
          document.id,
          document.nodeId as string,
          nodeRow.project_id,
          document.revision,
          JSON.stringify(document),
        ],
      );
    }
  }
}
