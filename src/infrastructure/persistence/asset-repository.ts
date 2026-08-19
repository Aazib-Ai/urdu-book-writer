import { SQLiteDatabase } from 'expo-sqlite';
import { AssetRepository } from '../../domain/repositories';
import { ProjectId, AssetId } from '../../domain/ids';
import { AssetEntry } from '../../domain/assets';

/**
 * SQLite-backed implementation of AssetRepository.
 * Manages project asset entries (images, custom fonts) in local SQLite database.
 */
export class SQLiteAssetRepository implements AssetRepository {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Registers a new asset or updates an existing asset record for a project.
   */
  async register(projectId: ProjectId, asset: AssetEntry): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO assets (
                id, project_id, type, filename, checksum, mime_type, file_size, data_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                type = excluded.type,
                filename = excluded.filename,
                checksum = excluded.checksum,
                mime_type = excluded.mime_type,
                file_size = excluded.file_size,
                data_json = excluded.data_json`,
      [
        asset.id as string,
        projectId as string,
        asset.type,
        asset.filename,
        asset.checksum,
        asset.mimeType,
        asset.fileSize,
        JSON.stringify(asset),
      ],
    );
  }

  /**
   * Removes an asset record by ID.
   */
  async remove(projectId: ProjectId, id: AssetId): Promise<void> {
    await this.db.runAsync('DELETE FROM assets WHERE project_id = ? AND id = ?', [
      projectId as string,
      id as string,
    ]);
  }

  /**
   * Finds an asset by its ID within a project.
   */
  async findById(projectId: ProjectId, id: AssetId): Promise<AssetEntry | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM assets WHERE project_id = ? AND id = ?',
      [projectId as string, id as string],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  /**
   * Finds an asset by its SHA-256 checksum within a project.
   */
  async findByChecksum(projectId: ProjectId, checksum: string): Promise<AssetEntry | null> {
    const row = await this.db.getFirstAsync<{ data_json: string }>(
      'SELECT data_json FROM assets WHERE project_id = ? AND checksum = ?',
      [projectId as string, checksum],
    );
    if (!row) return null;
    return JSON.parse(row.data_json);
  }

  /**
   * Lists all assets associated with a project.
   */
  async listByProject(projectId: ProjectId): Promise<AssetEntry[]> {
    const rows = await this.db.getAllAsync<{ data_json: string }>(
      'SELECT data_json FROM assets WHERE project_id = ?',
      [projectId as string],
    );
    return rows.map((row) => JSON.parse(row.data_json));
  }
}
