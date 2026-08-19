import { SQLiteDatabase } from 'expo-sqlite';
import { up as initialMigration } from './migrations/001-initial';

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
    await db.withTransactionAsync(async () => {
      await initialMigration(db);
      await db.runAsync('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)', [
        1,
        Date.now(),
      ]);
    });
  }
}
