import { SQLiteDatabase } from 'expo-sqlite';
import { ContentRepository } from '../../domain/repositories';
import { NodeId } from '../../domain/ids';
import { ContentDocument } from '../../domain/content';

export class SQLiteContentRepository implements ContentRepository {
  constructor(private db: SQLiteDatabase) {}

  async loadDocument(nodeId: NodeId): Promise<ContentDocument | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM content_documents WHERE node_id = ? OR project_id = ?',
      [nodeId as string, nodeId as string],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  async saveDocument(document: ContentDocument): Promise<void> {
    const existing = await this.db.getFirstAsync<{ id: string; revision: number }>(
      'SELECT id, revision FROM content_documents WHERE id = ? OR node_id = ?',
      [document.id, document.nodeId as string],
    );

    const projectId = document.nodeId as string;

    if (existing) {
      if (existing.revision >= document.revision) {
        throw new Error(
          `Conflict: document revision ${document.revision} is not greater than existing ${existing.revision}`,
        );
      }
      await this.db.runAsync(
        'UPDATE content_documents SET revision = ?, data_json = ? WHERE id = ?',
        [document.revision, JSON.stringify(document), existing.id],
      );
    } else {
      await this.db.runAsync(
        `INSERT INTO content_documents (id, node_id, project_id, revision, data_json) 
                 VALUES (?, ?, ?, ?, ?)`,
        [
          document.id,
          document.nodeId as string,
          projectId,
          document.revision,
          JSON.stringify(document),
        ],
      );
    }
  }
}
