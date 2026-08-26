import * as FileSystem from 'expo-file-system';
import { PageScene } from '../../../domain/pagination/page-scene';
import { PdfSerializer, PdfExportOptions } from './pdf-serializer';

export interface ExportProgress {
  phase: 'preparing' | 'embedding-fonts' | 'rendering-pages' | 'saving';
  progress: number; // 0 to 1
  message?: string;
}

export class ExportService {
  /**
   * Orchestrates the PDF export process.
   * Runs sequentially to manage memory.
   */
  public async exportToPdf(
    scenes: PageScene[],
    options: PdfExportOptions,
    onProgress: (progress: ExportProgress) => void,
    signal?: AbortSignal,
  ): Promise<string> {
    onProgress({ phase: 'preparing', progress: 0.1, message: 'Initializing PDF engine...' });

    if (signal?.aborted) throw new Error('Export cancelled');

    const serializer = new PdfSerializer(options);

    onProgress({ phase: 'rendering-pages', progress: 0.5, message: 'Rendering pages...' });

    // This would ideally be chunked or streamed for very large books
    const pdfBytes = serializer.serialize(scenes);

    if (signal?.aborted) throw new Error('Export cancelled');

    onProgress({ phase: 'saving', progress: 0.9, message: 'Saving file...' });

    // Write to temp file first for atomic operations
    const cacheDir = ((FileSystem as Record<string, unknown>).cacheDirectory as string) || 'cache/';
    const tempPath = `${cacheDir}export_temp_${Date.now()}.pdf`;

    // Convert Uint8Array to base64 for Expo FileSystem
    const base64Data = this.uint8ArrayToBase64(pdfBytes);
    await FileSystem.writeAsStringAsync(tempPath, base64Data, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const docDir = ((FileSystem as Record<string, unknown>).documentDirectory as string) || 'doc/';
    const finalPath = `${docDir}book_export.pdf`;
    await FileSystem.moveAsync({
      from: tempPath,
      to: finalPath,
    });

    onProgress({ phase: 'saving', progress: 1.0, message: 'Export complete' });

    return finalPath;
  }

  private uint8ArrayToBase64(bytes: Uint8Array): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let base64 = '';
    const len = bytes.length;
    let i = 0;

    for (; i + 2 < len; i += 3) {
      const b0 = bytes[i]!;
      const b1 = bytes[i + 1]!;
      const b2 = bytes[i + 2]!;
      base64 += chars[b0 >> 2];
      base64 += chars[((b0 & 3) << 4) | (b1 >> 4)];
      base64 += chars[((b1 & 15) << 2) | (b2 >> 6)];
      base64 += chars[b2 & 63];
    }

    if (i < len) {
      const b0 = bytes[i]!;
      base64 += chars[b0 >> 2];
      if (i + 1 < len) {
        const b1 = bytes[i + 1]!;
        base64 += chars[((b0 & 3) << 4) | (b1 >> 4)];
        base64 += chars[(b1 & 15) << 2];
        base64 += '=';
      } else {
        base64 += chars[(b0 & 3) << 4];
        base64 += '==';
      }
    }

    return base64;
  }
}
