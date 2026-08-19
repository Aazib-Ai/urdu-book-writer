import { sha256, sha256String, calculateCrc32 } from '../utils/crypto';

describe('Crypto & Hashing Utilities', () => {
  describe('SHA-256', () => {
    it('computes correct hash for empty string / empty buffer', () => {
      const hash = sha256(new Uint8Array(0));
      expect(hash).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    });

    it('computes correct NIST standard hash for "abc"', () => {
      const hash = sha256String('abc');
      expect(hash).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    });

    it('computes correct hash for Urdu and Arabic text', () => {
      const text = 'اردو کتاب نگار - بسم اللہ الرحمن الرحیم';
      const hash = sha256String(text);
      expect(hash).toHaveLength(64);
      expect(/^[0-9a-f]{64}$/.test(hash)).toBe(true);

      // Deterministic
      expect(sha256String(text)).toBe(hash);
    });

    it('produces different hashes for different inputs', () => {
      const hash1 = sha256String('باب اول');
      const hash2 = sha256String('باب دوم');
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('CRC-32', () => {
    it('computes correct CRC-32 for empty buffer', () => {
      const crc = calculateCrc32(new Uint8Array(0));
      expect(crc).toBe(0);
    });

    it('computes correct CRC-32 for "123456789"', () => {
      const data = new TextEncoder().encode('123456789');
      const crc = calculateCrc32(data);
      expect(crc).toBe(0xcbf43926 >>> 0);
    });

    it('computes deterministic CRC-32 for Urdu text', () => {
      const data = new TextEncoder().encode('اردو تحریر');
      const crc1 = calculateCrc32(data);
      const crc2 = calculateCrc32(data);
      expect(crc1).toBe(crc2);
      expect(crc1).toBeGreaterThan(0);
    });
  });
});
