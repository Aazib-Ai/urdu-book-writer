/**
 * Text Encoding Detection and Decoding Utility for Plain Text Import.
 * Prioritizes UTF-8, supports UTF-16LE, UTF-16BE, Windows-1256 (Arabic/Urdu), and ISO-8859-1.
 * Enforces strict decode validation: NEVER silently replaces invalid bytes with U+FFFD.
 */

export type SupportedEncoding = 'utf-8' | 'utf-16le' | 'utf-16be' | 'windows-1256' | 'iso-8859-1';

export interface DetectedEncodingResult {
  encoding: SupportedEncoding;
  confidence: number; // 0.0 to 1.0
  hasBom: boolean;
  sampleText: string;
  hasErrors: boolean;
}

export class TextDecodeError extends Error {
  constructor(
    message: string,
    public readonly byteOffset?: number,
  ) {
    super(message);
    this.name = 'TextDecodeError';
  }
}

/**
 * Windows-1256 code page lookup table for bytes 0x80 - 0xFF.
 * Essential for importing legacy Arabic and Urdu plain text files.
 */
const CP1256_TABLE: number[] = [
  // 0x80 - 0x8F
  0x20ac, 0x067e, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0679, 0x2039,
  0x0152, 0x0686, 0x0698, 0x0688,
  // 0x90 - 0x9F
  0x06af, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x06a9, 0x2122, 0x06da, 0x203a,
  0x0153, 0x200c, 0x200d, 0x06ba,
  // 0xA0 - 0xAF
  0x00a0, 0x060c, 0x00a2, 0x00a3, 0x00a4, 0x00a5, 0x00a6, 0x00a7, 0x00a8, 0x00a9, 0x06be, 0x00ab,
  0x00ac, 0x00ad, 0x00ae, 0x00af,
  // 0xB0 - 0xBF
  0x00b0, 0x00b1, 0x00b2, 0x00b3, 0x00b4, 0x00b5, 0x00b6, 0x00b7, 0x00b8, 0x00b9, 0x061b, 0x00bb,
  0x00bc, 0x00bd, 0x00be, 0x061f,
  // 0xC0 - 0xCF
  0x06c1, 0x0621, 0x0622, 0x0623, 0x0624, 0x0625, 0x0626, 0x0627, 0x0628, 0x0629, 0x062a, 0x062b,
  0x062c, 0x062d, 0x062e, 0x062f,
  // 0xD0 - 0xDF
  0x0630, 0x0631, 0x0632, 0x0633, 0x0634, 0x0635, 0x0636, 0x00d7, 0x0637, 0x0638, 0x0639, 0x063a,
  0x0640, 0x0641, 0x0642, 0x0643,
  // 0xE0 - 0xEF
  0x00e0, 0x0644, 0x00e2, 0x0645, 0x0646, 0x0647, 0x0648, 0x00e7, 0x00e8, 0x00e9, 0x00ea, 0x00eb,
  0x0649, 0x064a, 0x00ee, 0x00ef,
  // 0xF0 - 0xFF
  0x064b, 0x064c, 0x064d, 0x064e, 0x00f4, 0x064f, 0x0650, 0x00f7, 0x0651, 0x0652, 0x00ba, 0x00bb,
  0x0153, 0x0152, 0x00ff, 0x06d2,
];

/**
 * Validates whether byte sequence is strictly valid UTF-8.
 * Returns true if valid, false if invalid bytes / truncated sequences are present.
 */
export function isValidUtf8(bytes: Uint8Array): { valid: boolean; errorOffset?: number } {
  let i = 0;
  const len = bytes.length;

  while (i < len) {
    const b1 = bytes[i];
    if (b1 === undefined) break;
    if (b1 <= 0x7f) {
      // ASCII
      i++;
    } else if ((b1 & 0xe0) === 0xc0) {
      // 2-byte sequence (0xC2 - 0xDF)
      if (b1 < 0xc2) return { valid: false, errorOffset: i }; // Overlong
      if (i + 1 >= len) return { valid: false, errorOffset: i }; // Truncated
      const b2 = bytes[i + 1] ?? 0;
      if ((b2 & 0xc0) !== 0x80) return { valid: false, errorOffset: i + 1 };
      i += 2;
    } else if ((b1 & 0xf0) === 0xe0) {
      // 3-byte sequence (0xE0 - 0xEF)
      if (i + 2 >= len) return { valid: false, errorOffset: i };
      const b2 = bytes[i + 1] ?? 0;
      const b3 = bytes[i + 2] ?? 0;
      if ((b2 & 0xc0) !== 0x80 || (b3 & 0xc0) !== 0x80) return { valid: false, errorOffset: i + 1 };
      if (b1 === 0xe0 && b2 < 0xa0) return { valid: false, errorOffset: i }; // Overlong
      if (b1 === 0xed && b2 >= 0xa0) return { valid: false, errorOffset: i }; // Surrogate pair
      i += 3;
    } else if ((b1 & 0xf8) === 0xf0) {
      // 4-byte sequence (0xF0 - 0xF4)
      if (b1 > 0xf4) return { valid: false, errorOffset: i };
      if (i + 3 >= len) return { valid: false, errorOffset: i };
      const b2 = bytes[i + 1] ?? 0;
      const b3 = bytes[i + 2] ?? 0;
      const b4 = bytes[i + 3] ?? 0;
      if ((b2 & 0xc0) !== 0x80 || (b3 & 0xc0) !== 0x80 || (b4 & 0xc0) !== 0x80)
        return { valid: false, errorOffset: i + 1 };
      if (b1 === 0xf0 && b2 < 0x90) return { valid: false, errorOffset: i }; // Overlong
      if (b1 === 0xf4 && b2 > 0x8f) return { valid: false, errorOffset: i }; // Out of Unicode range
      i += 4;
    } else {
      return { valid: false, errorOffset: i };
    }
  }

  return { valid: true };
}

/**
 * Decodes UTF-8 bytes strictly, checking for decoding errors.
 */
export function decodeUtf8Strict(bytes: Uint8Array): string {
  const { valid, errorOffset } = isValidUtf8(bytes);
  if (!valid) {
    throw new TextDecodeError(
      `Invalid UTF-8 byte sequence encountered at offset ${errorOffset}`,
      errorOffset,
    );
  }

  // Skip UTF-8 BOM if present (0xEF, 0xBB, 0xBF)
  let slice = bytes;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    slice = bytes.subarray(3);
  }

  const decoder = new TextDecoder('utf-8', { fatal: true });
  return decoder.decode(slice);
}

/**
 * Decodes UTF-16LE bytes strictly.
 */
export function decodeUtf16LeStrict(bytes: Uint8Array): string {
  let slice = bytes;
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    slice = bytes.subarray(2);
  }
  if (slice.length % 2 !== 0) {
    throw new TextDecodeError('UTF-16LE byte length must be even');
  }
  const codeUnits: number[] = [];
  for (let i = 0; i < slice.length; i += 2) {
    const b0 = slice[i] ?? 0;
    const b1 = slice[i + 1] ?? 0;
    const codeUnit = b0 | (b1 << 8);
    codeUnits.push(codeUnit);
  }
  return String.fromCharCode(...codeUnits);
}

/**
 * Decodes UTF-16BE bytes strictly.
 */
export function decodeUtf16BeStrict(bytes: Uint8Array): string {
  let slice = bytes;
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    slice = bytes.subarray(2);
  }
  if (slice.length % 2 !== 0) {
    throw new TextDecodeError('UTF-16BE byte length must be even');
  }
  const codeUnits: number[] = [];
  for (let i = 0; i < slice.length; i += 2) {
    const b0 = slice[i] ?? 0;
    const b1 = slice[i + 1] ?? 0;
    const codeUnit = (b0 << 8) | b1;
    codeUnits.push(codeUnit);
  }
  return String.fromCharCode(...codeUnits);
}

/**
 * Decodes Windows-1256 bytes into Unicode string.
 */
export function decodeWindows1256(bytes: Uint8Array): string {
  const chars: string[] = [];
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i] ?? 0;
    if (b < 0x80) {
      chars.push(String.fromCharCode(b));
    } else {
      const codePoint = CP1256_TABLE[b - 0x80] ?? 0xfffd;
      chars.push(String.fromCodePoint(codePoint));
    }
  }
  return chars.join('');
}

/**
 * Decodes ISO-8859-1 bytes into Unicode string.
 */
export function decodeIso88591(bytes: Uint8Array): string {
  const chars: string[] = [];
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i] ?? 0;
    chars.push(String.fromCharCode(b));
  }
  return chars.join('');
}

/**
 * Decodes text bytes using the specified encoding.
 * Throws TextDecodeError if undecodable bytes are found in strict modes.
 */
export function decodeText(bytes: Uint8Array, encoding: SupportedEncoding): string {
  switch (encoding) {
    case 'utf-8':
      return decodeUtf8Strict(bytes);
    case 'utf-16le':
      return decodeUtf16LeStrict(bytes);
    case 'utf-16be':
      return decodeUtf16BeStrict(bytes);
    case 'windows-1256':
      return decodeWindows1256(bytes);
    case 'iso-8859-1':
      return decodeIso88591(bytes);
    default:
      throw new TextDecodeError(`Unsupported encoding: ${encoding}`);
  }
}

/**
 * Detects text encoding from byte sample, returning encoding confidence and sample.
 */
export function detectEncoding(bytes: Uint8Array, sampleLimit = 1024): DetectedEncodingResult {
  if (!bytes || bytes.length === 0) {
    return {
      encoding: 'utf-8',
      confidence: 1.0,
      hasBom: false,
      sampleText: '',
      hasErrors: false,
    };
  }

  // 1. Check BOMs
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    const sampleBytes = bytes.subarray(3, Math.min(bytes.length, sampleLimit + 3));
    const sampleText = new TextDecoder('utf-8').decode(sampleBytes);
    return {
      encoding: 'utf-8',
      confidence: 1.0,
      hasBom: true,
      sampleText,
      hasErrors: false,
    };
  }

  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    const sampleBytes = bytes.subarray(0, Math.min(bytes.length, sampleLimit + 2));
    const sampleText = decodeUtf16LeStrict(sampleBytes);
    return {
      encoding: 'utf-16le',
      confidence: 1.0,
      hasBom: true,
      sampleText,
      hasErrors: false,
    };
  }

  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    const sampleBytes = bytes.subarray(0, Math.min(bytes.length, sampleLimit + 2));
    const sampleText = decodeUtf16BeStrict(sampleBytes);
    return {
      encoding: 'utf-16be',
      confidence: 1.0,
      hasBom: true,
      sampleText,
      hasErrors: false,
    };
  }

  // 2. Check for UTF-16 without BOM (look for high frequency of null bytes in alternate positions)
  if (bytes.length >= 4) {
    let evenZeros = 0;
    let oddZeros = 0;
    const checkLen = Math.min(bytes.length, 500);
    for (let i = 0; i < checkLen; i++) {
      if (bytes[i] === 0) {
        if (i % 2 === 0) evenZeros++;
        else oddZeros++;
      }
    }
    if (oddZeros > checkLen * 0.3 && evenZeros < checkLen * 0.05) {
      // High null bytes in odd positions -> UTF-16LE
      try {
        const sampleText = decodeUtf16LeStrict(
          bytes.subarray(0, Math.min(bytes.length, sampleLimit)),
        );
        return {
          encoding: 'utf-16le',
          confidence: 0.9,
          hasBom: false,
          sampleText,
          hasErrors: false,
        };
      } catch {
        // Fall through
      }
    }
    if (evenZeros > checkLen * 0.3 && oddZeros < checkLen * 0.05) {
      // High null bytes in even positions -> UTF-16BE
      try {
        const sampleText = decodeUtf16BeStrict(
          bytes.subarray(0, Math.min(bytes.length, sampleLimit)),
        );
        return {
          encoding: 'utf-16be',
          confidence: 0.9,
          hasBom: false,
          sampleText,
          hasErrors: false,
        };
      } catch {
        // Fall through
      }
    }
  }

  // 3. UTF-8 Validation
  const utf8Check = isValidUtf8(bytes);
  if (utf8Check.valid) {
    const sampleBytes = bytes.subarray(0, Math.min(bytes.length, sampleLimit));
    const sampleText = new TextDecoder('utf-8').decode(sampleBytes);
    return {
      encoding: 'utf-8',
      confidence: 0.95,
      hasBom: false,
      sampleText,
      hasErrors: false,
    };
  }

  // 4. Fallback: Windows-1256 (Check if byte distribution matches Arabic/Urdu ANSI)
  let arabicAnsiCount = 0;
  const checkLen = Math.min(bytes.length, sampleLimit);
  for (let i = 0; i < checkLen; i++) {
    const b = bytes[i] ?? 0;
    // 0xC0-0xFF in CP1256 are mostly Arabic/Urdu letters
    if (b >= 0xc0 && b <= 0xff) {
      arabicAnsiCount++;
    }
  }

  if (arabicAnsiCount > checkLen * 0.1) {
    const sampleText = decodeWindows1256(bytes.subarray(0, checkLen));
    return {
      encoding: 'windows-1256',
      confidence: 0.8,
      hasBom: false,
      sampleText,
      hasErrors: false,
    };
  }

  // 5. Generic ISO-8859-1 fallback with error note
  const sampleText = decodeIso88591(bytes.subarray(0, checkLen));
  return {
    encoding: 'iso-8859-1',
    confidence: 0.5,
    hasBom: false,
    sampleText,
    hasErrors: true,
  };
}
