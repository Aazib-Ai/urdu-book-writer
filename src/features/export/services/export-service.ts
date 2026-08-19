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
    signal?: AbortSignal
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
    const cacheDir = (FileSystem as Record<string, unknown>).cacheDirectory as string || 'cache/';
    const tempPath = `${cacheDir}export_temp_${Date.now()}.pdf`;
    
    // Convert Uint8Array to base64 for Expo FileSystem
    const base64Data = this.uint8ArrayToBase64(pdfBytes);
    await FileSystem.writeAsStringAsync(tempPath, base64Data, { encoding: FileSystem.EncodingType.Base64 });
    
    const docDir = (FileSystem as Record<string, unknown>).documentDirectory as string || 'doc/';
    const finalPath = `${docDir}book_export.pdf`;
    await FileSystem.moveAsync({
      from: tempPath,
      to: finalPath,
    });
    
    onProgress({ phase: 'saving', progress: 1.0, message: 'Export complete' });
    
    return finalPath;
  }

  private uint8ArrayToBase64(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]!);
    }
    return btoa(binary); // Need a proper base64 implementation in RN context if btoa is unavailable
  }
}
