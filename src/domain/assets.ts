import { AssetId, FontId } from './ids';

export interface AssetEntry {
  id: AssetId | FontId;
  type: 'image' | 'font';
  filename: string;
  checksum: string;
  mimeType: string;
  dimensions?: { width: number; height: number };
  fileSize: number;
  licensingInfo?: string;
  embeddingPermission?: boolean;
}
