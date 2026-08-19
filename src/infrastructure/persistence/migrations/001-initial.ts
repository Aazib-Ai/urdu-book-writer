import { SQLiteDatabase } from 'expo-sqlite';

export async function up(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            description TEXT,
            locale TEXT NOT NULL,
            schema_version INTEGER NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL,
            data_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS outline_nodes (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            parent_id TEXT,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            sort_order INTEGER NOT NULL,
            include_in_export INTEGER NOT NULL,
            data_json TEXT NOT NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );
        CREATE INDEX idx_outline_project ON outline_nodes(project_id);
        CREATE INDEX idx_outline_parent ON outline_nodes(parent_id);

        CREATE TABLE IF NOT EXISTS content_documents (
            id TEXT PRIMARY KEY,
            node_id TEXT NOT NULL UNIQUE,
            project_id TEXT NOT NULL,
            revision INTEGER NOT NULL,
            data_json TEXT NOT NULL,
            FOREIGN KEY (node_id) REFERENCES outline_nodes(id) ON DELETE CASCADE,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS style_sheets (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL UNIQUE,
            revision INTEGER NOT NULL,
            data_json TEXT NOT NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS page_configurations (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL UNIQUE,
            data_json TEXT NOT NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS assets (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            type TEXT NOT NULL,
            filename TEXT NOT NULL,
            checksum TEXT NOT NULL,
            mime_type TEXT NOT NULL,
            file_size INTEGER NOT NULL,
            data_json TEXT NOT NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );
        CREATE INDEX idx_assets_project ON assets(project_id);
        CREATE INDEX idx_assets_checksum ON assets(checksum);

        CREATE TABLE IF NOT EXISTS recovery_journal (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            timestamp INTEGER NOT NULL,
            operation_type TEXT NOT NULL,
            aggregate_id TEXT NOT NULL,
            data_json TEXT NOT NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );
        CREATE INDEX idx_recovery_project ON recovery_journal(project_id);
    `);
}
