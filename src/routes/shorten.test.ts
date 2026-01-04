import { createShortenRouter } from './shorten';
import { createTestDatabase } from '../db/database';
import Database from 'better-sqlite3';
import express from 'express';
import request from 'supertest';

describe('shorten router', () => {
  let db: Database.Database;
  let app: express.Express;

  beforeEach(() => {
    db = createTestDatabase();
    db.prepare('INSERT INTO api_keys (key, name) VALUES (?, ?)').run('test-key', 'Test');

    app = express();
    app.use(express.json());

    // Mock API key middleware
    app.use((req, _res, next) => {
      req.apiKey = 'test-key';
      next();
    });

    app.use(createShortenRouter(db));
  });

  afterEach(() => {
    db.close();
  });

  describe('POST /shorten', () => {
    it('should create short URL', async () => {
      const res = await request(app)
        .post('/shorten')
        .send({ url: 'https://example.com' });

      expect(res.status).toBe(201);
      expect(res.body.code).toHaveLength(7);
    });

    it('should return 400 when URL is missing', async () => {
      const res = await request(app)
        .post('/shorten')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('URL is required');
    });

    it('should return 400 for invalid URL', async () => {
      const res = await request(app)
        .post('/shorten')
        .send({ url: 'not-a-url' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Invalid URL');
    });

    it('should handle database errors gracefully', async () => {
      // Close the database to force an error
      db.close();

      const res = await request(app)
        .post('/shorten')
        .send({ url: 'https://example.com' });

      expect(res.status).toBe(500);
      expect(res.body.error).toBe('Failed to create short URL');
    });
  });
});
