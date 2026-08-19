/**
 * File System and Storage Access Framework (SAF) Adapter Interface.
 * Allows decoupling file operations from React Native / Expo / Android native modules,
 * enabling testing, mock environments, and future platform extensions.
 */

export interface IBackupFileAdapter {
  /**
   * Writes raw bytes to an application-managed temporary staging file.
   */
  writeTempFile(data: Uint8Array, filename: string): Promise<string>;

  /**
   * Atomically moves/renames a temporary staging file to its final destination.
   */
  renameTempFile(tempPath: string, finalPath: string): Promise<void>;

  /**
   * Deletes a local file (e.g. cleans up temporary files on completion or failure).
   */
  deleteFile(path: string): Promise<void>;

  /**
   * Reads all bytes from a local file path or content URI.
   */
  readFile(uriOrPath: string): Promise<Uint8Array>;

  /**
   * Saves binary data to user-selected storage via Android Storage Access Framework (SAF).
   */
  saveToStorage(
    filename: string,
    mimeType: string,
    data: Uint8Array,
  ): Promise<{ uri: string; filename: string }>;

  /**
   * Prompts the user to pick an existing archive or text file.
   */
  pickFile(
    mimeTypes: string[],
  ): Promise<{ uri: string; filename: string; size: number; data?: Uint8Array } | null>;
}

/**
 * In-memory / Mock file adapter for unit tests and non-native environments.
 */
export class InMemoryBackupFileAdapter implements IBackupFileAdapter {
  private files = new Map<string, Uint8Array>();
  private tempCounter = 0;
  private mockPickedFile: { uri: string; filename: string; size: number; data: Uint8Array } | null =
    null;

  setMockPickedFile(
    file: { uri: string; filename: string; size: number; data: Uint8Array } | null,
  ): void {
    this.mockPickedFile = file;
  }

  async writeTempFile(data: Uint8Array, filename: string): Promise<string> {
    this.tempCounter++;
    const tempPath = `/tmp/staging_${this.tempCounter}_${filename}`;
    this.files.set(tempPath, data.slice());
    return tempPath;
  }

  async renameTempFile(tempPath: string, finalPath: string): Promise<void> {
    const data = this.files.get(tempPath);
    if (!data) {
      throw new Error(`Temp file not found: ${tempPath}`);
    }
    this.files.delete(tempPath);
    this.files.set(finalPath, data);
  }

  async deleteFile(path: string): Promise<void> {
    this.files.delete(path);
  }

  async readFile(uriOrPath: string): Promise<Uint8Array> {
    const data = this.files.get(uriOrPath);
    if (!data) {
      if (this.mockPickedFile && this.mockPickedFile.uri === uriOrPath) {
        return this.mockPickedFile.data;
      }
      throw new Error(`File not found: ${uriOrPath}`);
    }
    return data;
  }

  async saveToStorage(
    filename: string,
    _mimeType: string,
    data: Uint8Array,
  ): Promise<{ uri: string; filename: string }> {
    const uri = `storage://saf/${filename}`;
    this.files.set(uri, data.slice());
    return { uri, filename };
  }

  async pickFile(
    _mimeTypes: string[],
  ): Promise<{ uri: string; filename: string; size: number; data?: Uint8Array } | null> {
    return this.mockPickedFile;
  }

  getStoredFiles(): Map<string, Uint8Array> {
    return this.files;
  }
}
