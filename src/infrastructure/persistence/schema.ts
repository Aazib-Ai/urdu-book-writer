import { SQLiteDatabase } from 'expo-sqlite';
import { up as initialMigration } from './migrations/001-initial';
import { up as removeOutlineMigration } from './migrations/002-remove-outline';

export async function initSchema(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY,
            applied_at INTEGER NOT NULL
        );
    `);

  const result = await db.getFirstAsync<{ version: number }>(
    'SELECT MAX(version) as version FROM schema_migrations',
  );
  const currentVersion = result?.version ?? 0;

  if (currentVersion < 1) {
    try {
      await initialMigration(db);
      await db.runAsync(
        'INSERT OR REPLACE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        [1, Date.now()],
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('already exists')) {
        await db.runAsync(
          'INSERT OR REPLACE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
          [1, Date.now()],
        );
      } else {
        console.error('Migration error in initSchema (001):', err);
        throw err;
      }
    }
  }

  if (currentVersion < 2) {
    try {
      await removeOutlineMigration(db);
      await db.runAsync(
        'INSERT OR REPLACE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        [2, Date.now()],
      );
    } catch (err: unknown) {
      console.error('Migration error in initSchema (002):', err);
      throw err;
    }
  }
}
