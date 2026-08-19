import { SQLiteDatabase } from 'expo-sqlite';
import { PageConfigRepository } from '../../domain/repositories';
import { ProjectId } from '../../domain/ids';
import { PageConfiguration } from '../../domain/page-config';

/**
 * SQLite-backed implementation of PageConfigRepository.
 */
export class SQLitePageConfigRepository implements PageConfigRepository {
  constructor(private db: SQLiteDatabase) {}

  async load(projectId: ProjectId): Promise<PageConfiguration | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM page_configurations WHERE project_id = ?',
      [projectId as string],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  async save(projectId: ProjectId, config: PageConfiguration): Promise<void> {
    const id = `page-config-${projectId}`;
    await this.db.runAsync(
      `INSERT INTO page_configurations (id, project_id, data_json)
             VALUES (?, ?, ?)
             ON CONFLICT(project_id) DO UPDATE SET
             data_json = excluded.data_json`,
      [id, projectId as string, JSON.stringify(config)],
    );
  }
}
