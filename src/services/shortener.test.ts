import { generateShortCode, createShortUrl, getOriginalUrl, isValidUrl } from './shortener';
import { createTestDatabase } from '../db/database';
import Database from 'better-sqlite3';

describe('shortener service', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createTestDatabase();
  });

  afterEach(() => {
    db.close();
  });

  describe('generateShortCode', () => {
    it('should generate a 7 character code', () => {
      const code = generateShortCode(db);
      expect(code).toHaveLength(7);
    });

    it('should generate alphanumeric codes', () => {
      const code = generateShortCode(db);
      expect(code).toMatch(/^[0-9A-Za-z]+$/);
    });

    it('should generate unique codes', () => {
      const codes = new Set<string>();
      for (let i = 0; i < 100; i++) {
        codes.add(generateShortCode(db));
      }
      expect(codes.size).toBe(100);
    });

    it('should avoid collisions with existing codes', () => {
      // Insert a code manually
      const existingCode = 'abc1234';
      db.prepare('INSERT INTO urls (code, original_url, api_key) VALUES (?, ?, ?)').run(
        existingCode,
        'https://example.com',
        'test-key'
      );

      // Generate many codes and ensure none match the existing one
      for (let i = 0; i < 50; i++) {
        const code = generateShortCode(db);
        expect(code).not.toBe(existingCode);
      }
    });
  });

  describe('createShortUrl', () => {
    it('should create a short URL and return the code', () => {
      const code = createShortUrl(db, 'https://example.com', 'test-key');
      expect(code).toHaveLength(7);

      const row = db.prepare('SELECT * FROM urls WHERE code = ?').get(code) as { original_url: string };
      expect(row.original_url).toBe('https://example.com');
    });

    it('should store the API key with the URL', () => {
      const code = createShortUrl(db, 'https://example.com', 'my-api-key');

      const row = db.prepare('SELECT api_key FROM urls WHERE code = ?').get(code) as { api_key: string };
      expect(row.api_key).toBe('my-api-key');
    });
  });

  describe('getOriginalUrl', () => {
    it('should return the original URL for a valid code', () => {
      const code = createShortUrl(db, 'https://example.com/path', 'test-key');
      const result = getOriginalUrl(db, code);
      expect(result).toBe('https://example.com/path');
    });

    it('should return null for non-existent code', () => {
      const result = getOriginalUrl(db, 'nonexistent');
      expect(result).toBeNull();
    });
  });

  describe('isValidUrl', () => {
    it('should accept valid http URLs', () => {
      expect(isValidUrl('http://example.com')).toBe(true);
      expect(isValidUrl('http://example.com/path')).toBe(true);
      expect(isValidUrl('http://example.com/path?query=1')).toBe(true);
    });

    it('should accept valid https URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('https://sub.example.com/path')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(isValidUrl('not-a-url')).toBe(false);
      expect(isValidUrl('ftp://example.com')).toBe(false);
      expect(isValidUrl('')).toBe(false);
      expect(isValidUrl('javascript:alert(1)')).toBe(false);
    });
  });
});
