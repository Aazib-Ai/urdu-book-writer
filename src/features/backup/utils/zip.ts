/**
 * Pure TypeScript ZIP Archive Reader and Writer.
 * Implements PKZip 2.0 format with:
 * - Method 0 (STORE) for creation and reading
 * - Method 8 (DEFLATE) decompression (RFC 1951) for reading compressed archives
 * - Strict Zip-Slip path traversal defense
 * - Bounded Decompression Bomb defense
 */

import { calculateCrc32 } from './crypto';

// Safety limits
export const ZIP_LIMITS = {
  MAX_ENTRY_COUNT: 10000,
  MAX_ENTRY_SIZE: 500 * 1024 * 1024, // 500 MB
  MAX_TOTAL_UNCOMPRESSED_SIZE: 2 * 1024 * 1024 * 1024, // 2 GB
  MAX_COMPRESSION_RATIO: 100, // 100:1 ratio limit for compressed payloads
};

export interface ZipEntry {
  name: string;
  data: Uint8Array;
  comment?: string;
  lastModified?: Date;
}

export class ZipSecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ZipSecurityError';
  }
}

export class ZipFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ZipFormatError';
  }
}

/**
 * Validates entry path for zip-slip / traversal attacks.
 * Rejects:
 * - Absolute paths (/foo or \foo)
 * - Drive letters (C:\foo or C:/foo)
 * - Parent directory traversal (../ or ..\ or standalone ..)
 * - Null bytes (\0)
 * Returns normalized safe path.
 */
export function sanitizeZipEntryPath(rawPath: string): string {
  if (!rawPath || typeof rawPath !== 'string') {
    throw new ZipSecurityError('Entry name cannot be empty');
  }

  if (rawPath.includes('\0')) {
    throw new ZipSecurityError(`Invalid entry name with null byte: ${rawPath}`);
  }

  // Check for drive letters like "C:" or "D:"
  if (/^[a-zA-Z]:/.test(rawPath)) {
    throw new ZipSecurityError(`Zip-slip attempt with drive letter: ${rawPath}`);
  }

  // Normalize slashes
  const normalized = rawPath.replace(/\\/g, '/');

  // Reject leading slash (absolute path)
  if (normalized.startsWith('/')) {
    throw new ZipSecurityError(`Zip-slip attempt with absolute path: ${rawPath}`);
  }

  const segments = normalized.split('/');
  const cleanSegments: string[] = [];

  for (const seg of segments) {
    if (seg === '' || seg === '.') {
      continue;
    }
    if (seg === '..') {
      throw new ZipSecurityError(`Zip-slip path traversal attempt detected: ${rawPath}`);
    }
    cleanSegments.push(seg);
  }

  if (cleanSegments.length === 0) {
    throw new ZipSecurityError(`Invalid empty path after normalization: ${rawPath}`);
  }

  const isDir = normalized.endsWith('/');
  return cleanSegments.join('/') + (isDir ? '/' : '');
}

/**
 * Encodes DOS date and time from a JavaScript Date.
 */
function toDosDateTime(date: Date): { dosDate: number; dosTime: number } {
  const d = date || new Date();
  const dosTime =
    ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() >> 1) & 0x1f);
  const year = Math.max(1980, d.getFullYear());
  const dosDate =
    (((year - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
  return { dosDate, dosTime };
}

/**
 * Decodes DOS date and time to a JavaScript Date.
 */
function fromDosDateTime(dosDate: number, dosTime: number): Date {
  const sec = (dosTime & 0x1f) * 2;
  const min = (dosTime >> 5) & 0x3f;
  const hour = (dosTime >> 11) & 0x1f;
  const day = dosDate & 0x1f;
  const month = ((dosDate >> 5) & 0x0f) - 1;
  const year = ((dosDate >> 9) & 0x7f) + 1980;
  return new Date(year, Math.max(0, month), Math.max(1, day), hour, min, sec);
}

// ---------------------------------------------------------------------------
// RFC 1951 Raw Inflate (Deflate Decompressor)
// ---------------------------------------------------------------------------

class BitReader {
  private bytePos = 0;
  private bitPos = 0;

  constructor(private buf: Uint8Array) {}

  readBit(): number {
    if (this.bytePos >= this.buf.length) return 0;
    const currentByte = this.buf[this.bytePos] ?? 0;
    const bit = (currentByte >> this.bitPos) & 1;
    this.bitPos++;
    if (this.bitPos === 8) {
      this.bitPos = 0;
      this.bytePos++;
    }
    return bit;
  }

  readBits(count: number): number {
    let res = 0;
    for (let i = 0; i < count; i++) {
      res |= this.readBit() << i;
    }
    return res;
  }

  alignByte(): void {
    if (this.bitPos !== 0) {
      this.bitPos = 0;
      this.bytePos++;
    }
  }

  readByte(): number {
    this.alignByte();
    if (this.bytePos >= this.buf.length)
      throw new ZipFormatError('Unexpected end of compressed stream');
    const byte = this.buf[this.bytePos++];
    if (byte === undefined) throw new ZipFormatError('Unexpected end of compressed stream');
    return byte;
  }

  readShort(): number {
    const b1 = this.readByte();
    const b2 = this.readByte();
    return (b2 << 8) | b1;
  }

  hasMore(): boolean {
    return this.bytePos < this.buf.length;
  }
}

/**
 * Builds canonical Huffman decoding lookup table.
 */
interface HuffmanTree {
  maxBits: number;
  table: Map<string, number>;
}

function buildHuffmanTree(lengths: number[]): HuffmanTree {
  const blCount = new Uint32Array(16);
  let maxBits = 0;
  for (const len of lengths) {
    if (len !== undefined && len > 0) {
      const count = blCount[len] ?? 0;
      blCount[len] = count + 1;
      if (len > maxBits) maxBits = len;
    }
  }

  let code = 0;
  const nextCode = new Uint32Array(16);
  for (let bits = 1; bits <= 15; bits++) {
    const prevCount = blCount[bits - 1] ?? 0;
    code = (code + prevCount) << 1;
    nextCode[bits] = code;
  }

  const table = new Map<string, number>();
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i];
    if (len !== undefined && len !== 0) {
      const c = nextCode[len] ?? 0;
      nextCode[len] = c + 1;
      const key = `${len}:${c}`;
      table.set(key, i);
    }
  }

  return { maxBits, table };
}

function decodeHuffmanSymbol(reader: BitReader, tree: HuffmanTree): number {
  let curCode = 0;
  for (let len = 1; len <= tree.maxBits; len++) {
    const bit = reader.readBit();
    curCode = (curCode << 1) | bit;
    const key = `${len}:${curCode}`;
    const sym = tree.table.get(key);
    if (sym !== undefined) {
      return sym;
    }
  }
  throw new ZipFormatError('Invalid Huffman code encountered during decompression');
}

const LENGTH_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131,
  163, 195, 227, 258,
];
const LENGTH_EXTRA = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
];
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049,
  3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
const DIST_EXTRA = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
];
const CLEN_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

// Fixed Huffman trees
let fixedLitTree: HuffmanTree | null = null;
let fixedDistTree: HuffmanTree | null = null;

function getFixedTrees(): { litTree: HuffmanTree; distTree: HuffmanTree } {
  if (!fixedLitTree || !fixedDistTree) {
    const litLengths = new Array(288);
    for (let i = 0; i <= 143; i++) litLengths[i] = 8;
    for (let i = 144; i <= 255; i++) litLengths[i] = 9;
    for (let i = 256; i <= 279; i++) litLengths[i] = 7;
    for (let i = 280; i <= 287; i++) litLengths[i] = 8;
    fixedLitTree = buildHuffmanTree(litLengths);

    const distLengths = new Array(32).fill(5);
    fixedDistTree = buildHuffmanTree(distLengths);
  }
  return { litTree: fixedLitTree, distTree: fixedDistTree };
}

/**
 * Inflates raw DEFLATE bytes into uncompressed bytes with bounded output limits.
 */
export function inflateRaw(compressed: Uint8Array, expectedSize?: number): Uint8Array {
  const reader = new BitReader(compressed);
  const out: number[] = [];
  const maxOutput = expectedSize !== undefined ? expectedSize : ZIP_LIMITS.MAX_ENTRY_SIZE;

  let isFinal = 0;
  while (!isFinal) {
    isFinal = reader.readBit();
    const btype = reader.readBits(2);

    if (btype === 0) {
      // Uncompressed block
      reader.alignByte();
      const len = reader.readShort();
      const nlen = reader.readShort();
      if ((len ^ 0xffff) !== nlen) {
        throw new ZipFormatError('Invalid uncompressed block lengths in DEFLATE stream');
      }
      for (let i = 0; i < len; i++) {
        if (out.length >= maxOutput) {
          throw new ZipSecurityError(`Decompression size limit exceeded (${maxOutput} bytes)`);
        }
        out.push(reader.readByte());
      }
    } else if (btype === 1 || btype === 2) {
      // Huffman block
      let litTree: HuffmanTree;
      let distTree: HuffmanTree;

      if (btype === 1) {
        const ft = getFixedTrees();
        litTree = ft.litTree;
        distTree = ft.distTree;
      } else {
        // Dynamic Huffman
        const hlit = reader.readBits(5) + 257;
        const hdist = reader.readBits(5) + 1;
        const hclen = reader.readBits(4) + 4;

        const codeLengths = new Array(19).fill(0);
        for (let i = 0; i < hclen; i++) {
          const clenIdx = CLEN_ORDER[i];
          if (clenIdx !== undefined) {
            codeLengths[clenIdx] = reader.readBits(3);
          }
        }
        const codeTree = buildHuffmanTree(codeLengths);

        const allLengths: number[] = [];
        while (allLengths.length < hlit + hdist) {
          const sym = decodeHuffmanSymbol(reader, codeTree);
          if (sym <= 15) {
            allLengths.push(sym);
          } else if (sym === 16) {
            const copyCount = reader.readBits(2) + 3;
            const last = allLengths.length > 0 ? (allLengths[allLengths.length - 1] ?? 0) : 0;
            for (let k = 0; k < copyCount; k++) allLengths.push(last);
          } else if (sym === 17) {
            const zeroCount = reader.readBits(3) + 3;
            for (let k = 0; k < zeroCount; k++) allLengths.push(0);
          } else if (sym === 18) {
            const zeroCount = reader.readBits(7) + 11;
            for (let k = 0; k < zeroCount; k++) allLengths.push(0);
          }
        }

        litTree = buildHuffmanTree(allLengths.slice(0, hlit));
        distTree = buildHuffmanTree(allLengths.slice(hlit));
      }

      // Decode payload symbols
      while (true) {
        const sym = decodeHuffmanSymbol(reader, litTree);
        if (sym < 256) {
          if (out.length >= maxOutput) {
            throw new ZipSecurityError(`Decompression size limit exceeded (${maxOutput} bytes)`);
          }
          out.push(sym);
        } else if (sym === 256) {
          // End of block
          break;
        } else {
          const lenIndex = sym - 257;
          let length = LENGTH_BASE[lenIndex] ?? 0;
          const extraBits = LENGTH_EXTRA[lenIndex] ?? 0;
          if (extraBits > 0) {
            length += reader.readBits(extraBits);
          }

          const distSym = decodeHuffmanSymbol(reader, distTree);
          let distance = DIST_BASE[distSym] ?? 0;
          const distExtraBits = DIST_EXTRA[distSym] ?? 0;
          if (distExtraBits > 0) {
            distance += reader.readBits(distExtraBits);
          }

          if (distance > out.length || distance <= 0) {
            throw new ZipFormatError(`Invalid backward distance in DEFLATE stream: ${distance}`);
          }

          for (let k = 0; k < length; k++) {
            if (out.length >= maxOutput) {
              throw new ZipSecurityError(`Decompression size limit exceeded (${maxOutput} bytes)`);
            }
            const prevVal = out[out.length - distance] ?? 0;
            out.push(prevVal);
          }
        }
      }
    } else {
      throw new ZipFormatError(`Unsupported DEFLATE block type: ${btype}`);
    }
  }

  return new Uint8Array(out);
}

// ---------------------------------------------------------------------------
// ZIP Writer (PKZip 2.0 creation with STORE method)
// ---------------------------------------------------------------------------

export class ZipWriter {
  private entries: ZipEntry[] = [];

  /**
   * Adds a text or binary file entry to the archive.
   */
  addFile(name: string, content: string | Uint8Array, lastModified?: Date): void {
    const safeName = sanitizeZipEntryPath(name);
    const data = typeof content === 'string' ? new TextEncoder().encode(content) : content;
    this.entries.push({
      name: safeName,
      data,
      lastModified: lastModified || new Date(),
    });
  }

  /**
   * Builds and returns the complete binary ZIP package as a Uint8Array.
   */
  generate(): Uint8Array {
    const encoder = new TextEncoder();
    const localHeaders: Uint8Array[] = [];
    const centralHeaders: Uint8Array[] = [];

    let currentOffset = 0;

    for (const entry of this.entries) {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = entry.data;
      const crc = calculateCrc32(dataBytes);
      const { dosDate, dosTime } = toDosDateTime(entry.lastModified || new Date());
      const uncompressedSize = dataBytes.length;
      const compressedSize = uncompressedSize; // Method 0 (STORE)

      // Local File Header (30 bytes + name length)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true); // Local header signature
      lv.setUint16(4, 20, true); // Version needed to extract (2.0)
      lv.setUint16(6, 0x0800, true); // Flags (bit 11 = UTF-8 filename)
      lv.setUint16(8, 0, true); // Compression method (0 = STORE)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, compressedSize, true);
      lv.setUint32(22, uncompressedSize, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true); // Extra field length
      localHeader.set(nameBytes, 30);

      localHeaders.push(localHeader);
      localHeaders.push(dataBytes);

      // Central Directory Header (46 bytes + name length)
      const cdHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cdHeader.buffer);
      cv.setUint32(0, 0x02014b50, true); // Central directory signature
      cv.setUint16(4, 20, true); // Version made by
      cv.setUint16(6, 20, true); // Version needed
      cv.setUint16(8, 0x0800, true); // Flags (UTF-8)
      cv.setUint16(10, 0, true); // Method 0 (STORE)
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, compressedSize, true);
      cv.setUint32(24, uncompressedSize, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true); // Extra field len
      cv.setUint16(32, 0, true); // Comment len
      cv.setUint16(34, 0, true); // Disk start
      cv.setUint16(36, 0, true); // Internal attr
      cv.setUint32(38, 0, true); // External attr
      cv.setUint32(42, currentOffset, true); // Relative offset of local header
      cdHeader.set(nameBytes, 46);

      centralHeaders.push(cdHeader);
      currentOffset += localHeader.length + dataBytes.length;
    }

    const cdOffset = currentOffset;
    let cdSize = 0;
    for (const cd of centralHeaders) {
      cdSize += cd.length;
    }

    // End of Central Directory (22 bytes)
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); // EOCD signature
    ev.setUint16(4, 0, true); // Disk number
    ev.setUint16(6, 0, true); // Disk with CD
    ev.setUint16(8, this.entries.length, true); // Entries on this disk
    ev.setUint16(10, this.entries.length, true); // Total entries
    ev.setUint32(12, cdSize, true); // Size of central directory
    ev.setUint32(16, cdOffset, true); // Offset of central directory
    ev.setUint16(20, 0, true); // Comment length

    // Combine all parts
    const totalSize = cdOffset + cdSize + 22;
    const result = new Uint8Array(totalSize);
    let writeOffset = 0;

    for (const chunk of localHeaders) {
      result.set(chunk, writeOffset);
      writeOffset += chunk.length;
    }
    for (const chunk of centralHeaders) {
      result.set(chunk, writeOffset);
      writeOffset += chunk.length;
    }
    result.set(eocd, writeOffset);

    return result;
  }
}

// ---------------------------------------------------------------------------
// ZIP Reader (PKZip 2.0 parser with security checks and decompressor)
// ---------------------------------------------------------------------------

export class ZipReader {
  private view: DataView;
  private buffer: Uint8Array;

  constructor(data: Uint8Array) {
    if (!data || data.length < 22) {
      throw new ZipFormatError('Archive is too small or corrupt to be a valid ZIP package');
    }
    this.buffer = data;
    this.view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  }

  /**
   * Reads and extracts all entries in the ZIP archive.
   * Applies Zip-Slip and decompression-bomb security defenses.
   */
  readEntries(): ZipEntry[] {
    const eocdOffset = this.findEocdOffset();
    const totalEntries = this.view.getUint16(eocdOffset + 10, true);
    const cdSize = this.view.getUint32(eocdOffset + 12, true);
    const cdOffset = this.view.getUint32(eocdOffset + 16, true);

    if (totalEntries > ZIP_LIMITS.MAX_ENTRY_COUNT) {
      throw new ZipSecurityError(
        `Archive exceeds maximum permitted entry count (${totalEntries} > ${ZIP_LIMITS.MAX_ENTRY_COUNT})`,
      );
    }

    if (cdOffset + cdSize > this.buffer.length) {
      throw new ZipFormatError('Central directory pointers extend beyond archive boundary');
    }

    const decoder = new TextDecoder('utf-8');
    const entries: ZipEntry[] = [];
    let currentCdPos = cdOffset;
    let cumulativeUncompressedSize = 0;

    for (let i = 0; i < totalEntries; i++) {
      if (currentCdPos + 46 > this.buffer.length) {
        throw new ZipFormatError('Unexpected end of central directory header');
      }

      const sig = this.view.getUint32(currentCdPos, true);
      if (sig !== 0x02014b50) {
        throw new ZipFormatError(`Invalid central directory signature at offset ${currentCdPos}`);
      }

      const method = this.view.getUint16(currentCdPos + 10, true);
      const dosTime = this.view.getUint16(currentCdPos + 12, true);
      const dosDate = this.view.getUint16(currentCdPos + 14, true);
      const crc = this.view.getUint32(currentCdPos + 16, true);
      const compressedSize = this.view.getUint32(currentCdPos + 20, true);
      const uncompressedSize = this.view.getUint32(currentCdPos + 24, true);
      const nameLen = this.view.getUint16(currentCdPos + 28, true);
      const extraLen = this.view.getUint16(currentCdPos + 30, true);
      const commentLen = this.view.getUint16(currentCdPos + 32, true);
      const localHeaderOffset = this.view.getUint32(currentCdPos + 42, true);

      // Bounded size defense
      if (uncompressedSize > ZIP_LIMITS.MAX_ENTRY_SIZE) {
        throw new ZipSecurityError(
          `Entry exceeds maximum single file size limit: ${uncompressedSize} bytes`,
        );
      }
      cumulativeUncompressedSize += uncompressedSize;
      if (cumulativeUncompressedSize > ZIP_LIMITS.MAX_TOTAL_UNCOMPRESSED_SIZE) {
        throw new ZipSecurityError('Archive exceeds maximum total decompressed size (2 GB limit)');
      }

      const rawNameBytes = this.buffer.subarray(currentCdPos + 46, currentCdPos + 46 + nameLen);
      const rawName = decoder.decode(rawNameBytes);

      // Zip-Slip security check
      const safeName = sanitizeZipEntryPath(rawName);

      // Skip directory entries if they contain no data
      if (safeName.endsWith('/')) {
        currentCdPos += 46 + nameLen + extraLen + commentLen;
        continue;
      }

      // Read from Local File Header
      if (localHeaderOffset + 30 > this.buffer.length) {
        throw new ZipFormatError(`Local header offset out of bounds for entry: ${safeName}`);
      }
      const localSig = this.view.getUint32(localHeaderOffset, true);
      if (localSig !== 0x04034b50) {
        throw new ZipFormatError(`Invalid local header signature for entry: ${safeName}`);
      }

      const localNameLen = this.view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = this.view.getUint16(localHeaderOffset + 28, true);
      const dataOffset = localHeaderOffset + 30 + localNameLen + localExtraLen;

      if (dataOffset + compressedSize > this.buffer.length) {
        throw new ZipFormatError(
          `Compressed data extends beyond file bounds for entry: ${safeName}`,
        );
      }

      const rawData = this.buffer.subarray(dataOffset, dataOffset + compressedSize);
      let uncompressedData: Uint8Array;

      if (method === 0) {
        // STORE
        uncompressedData = rawData.slice();
      } else if (method === 8) {
        // DEFLATE
        uncompressedData = inflateRaw(rawData, uncompressedSize);
      } else {
        throw new ZipFormatError(`Unsupported compression method ${method} for entry: ${safeName}`);
      }

      // Verify CRC-32
      const actualCrc = calculateCrc32(uncompressedData);
      if (actualCrc !== crc) {
        throw new ZipFormatError(
          `CRC-32 mismatch for entry ${safeName}: expected 0x${crc.toString(16)}, got 0x${actualCrc.toString(16)}`,
        );
      }

      entries.push({
        name: safeName,
        data: uncompressedData,
        lastModified: fromDosDateTime(dosDate, dosTime),
      });

      currentCdPos += 46 + nameLen + extraLen + commentLen;
    }

    return entries;
  }

  private findEocdOffset(): number {
    // EOCD is at least 22 bytes, at the end of the file.
    // It can have a comment up to 65535 bytes.
    const minOffset = Math.max(0, this.buffer.length - 65557);
    for (let offset = this.buffer.length - 22; offset >= minOffset; offset--) {
      if (this.view.getUint32(offset, true) === 0x06054b50) {
        return offset;
      }
    }
    throw new ZipFormatError(
      'End of Central Directory record not found. File is corrupt or not a ZIP archive.',
    );
  }
}
