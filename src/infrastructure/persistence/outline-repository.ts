import { SQLiteDatabase } from 'expo-sqlite';
import { OutlineRepository } from '../../domain/repositories';
import { ProjectId } from '../../domain/ids';
import { OutlineNode } from '../../domain/outline';

export class SQLiteOutlineRepository implements OutlineRepository {
  constructor(private db: SQLiteDatabase) {}

  async loadTree(projectId: ProjectId): Promise<OutlineNode[]> {
    const rows = await this.db.getAllAsync<{ data_json: string }>(
      'SELECT data_json FROM outline_nodes WHERE project_id = ? ORDER BY sort_order ASC',
      [projectId as string],
    );
    return rows.map((row) => JSON.parse(row.data_json));
  }

  async saveTree(projectId: ProjectId, nodes: OutlineNode[]): Promise<void> {
    await this.db.withTransactionAsync(async () => {
      // Very naive: delete all and insert.
      // In a real app we might diff or upsert, but for tree saves this guarantees consistency.
      // Wait, we can't delete because content_documents references node_id ON DELETE CASCADE!
      // We must upsert.

      // Getting existing nodes
      const existingRows = await this.db.getAllAsync<{ id: string }>(
        'SELECT id FROM outline_nodes WHERE project_id = ?',
        [projectId as string],
      );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const newIds = new Set(nodes.map((n) => n.id as string));

      // Delete nodes that are not in the new tree
      for (const id of existingIds) {
        if (!newIds.has(id)) {
          await this.db.runAsync('DELETE FROM outline_nodes WHERE id = ?', [id]);
        }
      }

      // Insert or Update nodes
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (!node) continue;
        const sortOrder = i;

        await this.db.runAsync(
          `INSERT INTO outline_nodes (id, project_id, parent_id, type, title, sort_order, include_in_export, data_json)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                     ON CONFLICT(id) DO UPDATE SET
                     parent_id = excluded.parent_id,
                     sort_order = excluded.sort_order,
                     title = excluded.title,
                     include_in_export = excluded.include_in_export,
                     data_json = excluded.data_json`,
          [
            node.id,
            projectId as string,
            node.parentId ?? null,
            node.type,
            node.title,
            sortOrder,
            node.includeInExport ? 1 : 0,
            JSON.stringify(node),
          ],
        );
      }
    });
  }
}
