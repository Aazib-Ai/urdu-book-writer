import {
  ZipWriter,
  ZipReader,
  sanitizeZipEntryPath,
  ZipSecurityError,
  ZipFormatError,
} from '../utils/zip';

describe('ZipArchive Utility', () => {
  describe('Zip-Slip Path Sanitization', () => {
    it('normalizes valid relative paths', () => {
      expect(sanitizeZipEntryPath('manifest.json')).toBe('manifest.json');
      expect(sanitizeZipEntryPath('content/chapter1.json')).toBe('content/chapter1.json');
      expect(sanitizeZipEntryPath('styles/styles.json')).toBe('styles/styles.json');
      expect(sanitizeZipEntryPath('assets/fonts/font.ttf')).toBe('assets/fonts/font.ttf');
    });

    it('normalizes Windows backslashes to forward slashes', () => {
      expect(sanitizeZipEntryPath('content\\sub\\doc.json')).toBe('content/sub/doc.json');
    });

    it('rejects parent traversal paths (..)', () => {
      expect(() => sanitizeZipEntryPath('../evil.txt')).toThrow(ZipSecurityError);
      expect(() => sanitizeZipEntryPath('content/../../etc/passwd')).toThrow(ZipSecurityError);
      expect(() => sanitizeZipEntryPath('..\\..\\windows\\system32')).toThrow(ZipSecurityError);
      expect(() => sanitizeZipEntryPath('a/b/../../../c')).toThrow(ZipSecurityError);
    });

    it('rejects absolute paths', () => {
      expect(() => sanitizeZipEntryPath('/root/secret.txt')).toThrow(ZipSecurityError);
      expect(() => sanitizeZipEntryPath('\\windows\\boot.ini')).toThrow(ZipSecurityError);
    });

    it('rejects drive letters', () => {
      expect(() => sanitizeZipEntryPath('C:\\autoexec.bat')).toThrow(ZipSecurityError);
      expect(() => sanitizeZipEntryPath('D:/malicious.sh')).toThrow(ZipSecurityError);
    });

    it('rejects null bytes in entry names', () => {
      expect(() => sanitizeZipEntryPath('bad\0file.txt')).toThrow(ZipSecurityError);
    });

    it('rejects empty or whitespace-only paths', () => {
      expect(() => sanitizeZipEntryPath('')).toThrow(ZipSecurityError);
      expect(() => sanitizeZipEntryPath('.')).toThrow(ZipSecurityError);
    });
  });

  describe('ZipWriter & ZipReader Round-Trip', () => {
    it('creates a valid archive and reads entries losslessly', () => {
      const writer = new ZipWriter();
      writer.addFile('manifest.json', JSON.stringify({ title: 'Urdu Book', author: 'Author' }));
      writer.addFile('content/chapter1.json', 'اردو زبان کا تعارف و تاریخ');
      writer.addFile('binary.dat', new Uint8Array([1, 2, 3, 4, 5]));

      const zipBytes = writer.generate();
      expect(zipBytes.length).toBeGreaterThan(0);

      const reader = new ZipReader(zipBytes);
      const entries = reader.readEntries();

      expect(entries).toHaveLength(3);

      const manifestEntry = entries.find((e) => e.name === 'manifest.json');
      expect(manifestEntry).toBeDefined();
      const manifestObj = JSON.parse(new TextDecoder().decode(manifestEntry!.data));
      expect(manifestObj.title).toBe('Urdu Book');

      const contentEntry = entries.find((e) => e.name === 'content/chapter1.json');
      expect(contentEntry).toBeDefined();
      expect(new TextDecoder().decode(contentEntry!.data)).toBe('اردو زبان کا تعارف و تاریخ');

      const binaryEntry = entries.find((e) => e.name === 'binary.dat');
      expect(binaryEntry).toBeDefined();
      expect(binaryEntry!.data).toEqual(new Uint8Array([1, 2, 3, 4, 5]));
    });

    it('handles UTF-8 Urdu file paths and contents', () => {
      const writer = new ZipWriter();
      writer.addFile('ابواب/پہلا_باب.json', 'یہ پہلا باب ہے');

      const zipBytes = writer.generate();
      const reader = new ZipReader(zipBytes);
      const entries = reader.readEntries();

      expect(entries).toHaveLength(1);
      expect(entries[0]?.name).toBe('ابواب/پہلا_باب.json');
      expect(new TextDecoder().decode(entries[0]?.data)).toBe('یہ پہلا باب ہے');
    });
  });

  describe('Error Handling and Defenses', () => {
    it('throws ZipFormatError on corrupt or truncated archive', () => {
      expect(() => new ZipReader(new Uint8Array(10))).toThrow(ZipFormatError);
      expect(() => new ZipReader(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]))).toThrow(
        ZipFormatError,
      );
    });

    it('throws ZipFormatError when EOCD is missing', () => {
      const randomBytes = new Uint8Array(100);
      randomBytes.fill(42);
      expect(() => new ZipReader(randomBytes).readEntries()).toThrow(ZipFormatError);
    });
  });
});
