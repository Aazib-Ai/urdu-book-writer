import { SQLiteDatabase } from 'expo-sqlite';

export async function up(db: SQLiteDatabase): Promise<void> {
  // 1. Temporarily disable foreign key constraints to allow table restructuring
  await db.execAsync('PRAGMA foreign_keys = OFF;');

  try {
    // 2. Create the unified content_documents table without outline_nodes foreign key
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS content_documents_new (
        id TEXT PRIMARY KEY,
        node_id TEXT NOT NULL UNIQUE,
        project_id TEXT NOT NULL,
        revision INTEGER NOT NULL,
        data_json TEXT NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );
    `);

    // 3. Copy existing content documents if the old table exists
    const tableExists = await db.getFirstAsync<{ count: number }>(
      "SELECT count(*) as count FROM sqlite_master WHERE type='table' AND name='content_documents';",
    );

    if (tableExists && tableExists.count > 0) {
      await db.execAsync(`
        INSERT OR IGNORE INTO content_documents_new (id, node_id, project_id, revision, data_json)
        SELECT id, node_id, project_id, revision, data_json FROM content_documents;
        DROP TABLE content_documents;
      `);
    }

    await db.execAsync(`
      ALTER TABLE content_documents_new RENAME TO content_documents;
      CREATE INDEX IF NOT EXISTS idx_content_project ON content_documents(project_id);
    `);

    // 4. Drop outline_nodes table if it exists
    await db.execAsync('DROP TABLE IF EXISTS outline_nodes;');
  } finally {
    // Re-enable foreign key constraints
    await db.execAsync('PRAGMA foreign_keys = ON;');
  }
}
