import { SQLiteDatabase } from 'expo-sqlite';
import { StyleRepository } from '../../domain/repositories';
import { ProjectId } from '../../domain/ids';
import { StyleSheet } from '../../domain/styles';

/**
 * SQLite-backed implementation of StyleRepository.
 */
export class SQLiteStyleRepository implements StyleRepository {
  constructor(private db: SQLiteDatabase) {}

  async loadStyleSheet(projectId: ProjectId): Promise<StyleSheet | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM style_sheets WHERE project_id = ?',
      [projectId as string],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  async saveStyleSheet(projectId: ProjectId, styleSheet: StyleSheet): Promise<void> {
    const id = styleSheet.id || `style-${projectId}`;
    const revision = 1;
    await this.db.runAsync(
      `INSERT INTO style_sheets (id, project_id, revision, data_json)
             VALUES (?, ?, ?, ?)
             ON CONFLICT(project_id) DO UPDATE SET
             data_json = excluded.data_json,
             revision = excluded.revision`,
      [id, projectId as string, revision, JSON.stringify(styleSheet)],
    );
  }
}
