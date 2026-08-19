import { SQLiteDatabase } from 'expo-sqlite';
import { ProjectRepository } from '../../domain/repositories';
import { ProjectId } from '../../domain/ids';
import { ProjectManifest } from '../../domain/project-manifest';

export class SQLiteProjectRepository implements ProjectRepository {
  constructor(private db: SQLiteDatabase) {}

  async create(manifest: ProjectManifest): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO projects (
                id, title, author, description, locale, schema_version, created_at, updated_at, data_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        manifest.id,
        manifest.title,
        manifest.author,
        manifest.description ?? null,
        manifest.locale,
        manifest.schemaVersion,
        manifest.createdAt,
        manifest.updatedAt,
        JSON.stringify(manifest),
      ],
    );
  }

  async findById(id: ProjectId): Promise<ProjectManifest | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM projects WHERE id = ?',
      [id as string],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  async findAll(): Promise<ProjectManifest[]> {
    const rows = await this.db.getAllAsync<{ data_json: string }>(
      'SELECT data_json FROM projects ORDER BY updated_at DESC',
    );
    return rows.map((row) => JSON.parse(row.data_json));
  }

  async update(manifest: ProjectManifest): Promise<void> {
    const result = await this.db.runAsync(
      `UPDATE projects SET 
                title = ?, 
                author = ?, 
                description = ?, 
                locale = ?, 
                schema_version = ?, 
                updated_at = ?, 
                data_json = ? 
            WHERE id = ?`,
      [
        manifest.title,
        manifest.author,
        manifest.description ?? null,
        manifest.locale,
        manifest.schemaVersion,
        manifest.updatedAt,
        JSON.stringify(manifest),
        manifest.id as string,
      ],
    );
    if (result.changes === 0) {
      throw new Error(`Project with id ${manifest.id} not found`);
    }
  }

  async delete(id: ProjectId): Promise<void> {
    await this.db.runAsync('DELETE FROM projects WHERE id = ?', [id as string]);
  }
}
