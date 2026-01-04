import { createTestDatabase, initializeSchema, closeDatabase, setDatabase, getDatabase } from './database';
import Database from 'better-sqlite3';

describe('database', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createTestDatabase();
  });

  afterEach(() => {
    db.close();
    closeDatabase();
  });

  describe('initializeSchema', () => {
    it('should create urls table', () => {
      const tables = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='urls'")
        .all();
      expect(tables).toHaveLength(1);
    });

    it('should create api_keys table', () => {
      const tables = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='api_keys'")
        .all();
      expect(tables).toHaveLength(1);
    });

    it('should create index on urls.code', () => {
      const indexes = db
        .prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_urls_code'")
        .all();
      expect(indexes).toHaveLength(1);
    });

    it('should create index on api_keys.key', () => {
      const indexes = db
        .prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_api_keys_key'")
        .all();
      expect(indexes).toHaveLength(1);
    });

    it('should be idempotent', () => {
      // Running initializeSchema again should not throw
      expect(() => initializeSchema(db)).not.toThrow();
    });
  });

  describe('urls table', () => {
    it('should enforce unique code constraint', () => {
      db.prepare('INSERT INTO urls (code, original_url, api_key) VALUES (?, ?, ?)').run(
        'abc123',
        'https://example.com',
        'key1'
      );

      expect(() => {
        db.prepare('INSERT INTO urls (code, original_url, api_key) VALUES (?, ?, ?)').run(
          'abc123',
          'https://other.com',
          'key2'
        );
      }).toThrow();
    });
  });

  describe('api_keys table', () => {
    it('should enforce unique key constraint', () => {
      db.prepare('INSERT INTO api_keys (key, name) VALUES (?, ?)').run('key1', 'App 1');

      expect(() => {
        db.prepare('INSERT INTO api_keys (key, name) VALUES (?, ?)').run('key1', 'App 2');
      }).toThrow();
    });
  });

  describe('setDatabase and closeDatabase', () => {
    it('should set and close the database', () => {
      const testDb = createTestDatabase();
      setDatabase(testDb);

      // getDatabase should return the set database
      const retrieved = getDatabase();
      expect(retrieved).toBe(testDb);

      // Close should work without error
      closeDatabase();
    });

    it('should handle closeDatabase when no database is set', () => {
      closeDatabase();
      expect(() => closeDatabase()).not.toThrow();
    });
  });
});
