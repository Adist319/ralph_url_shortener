import request from 'supertest';
import { createApp } from './app';
import { createTestDatabase } from './db/database';
import Database from 'better-sqlite3';

describe('URL Shortener API', () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;
  const validApiKey = 'test-api-key';

  beforeEach(() => {
    db = createTestDatabase();
    db.prepare('INSERT INTO api_keys (key, name) VALUES (?, ?)').run(validApiKey, 'Test');
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });
  });

  describe('POST /shorten', () => {
    it('should create a short URL', async () => {
      const res = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .send({ url: 'https://example.com' });

      expect(res.status).toBe(201);
      expect(res.body.code).toHaveLength(7);
      expect(res.body.short_url).toContain(res.body.code);
    });

    it('should reject requests without API key', async () => {
      const res = await request(app)
        .post('/shorten')
        .send({ url: 'https://example.com' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Missing or invalid x-api-key header');
    });

    it('should reject requests with invalid API key', async () => {
      const res = await request(app)
        .post('/shorten')
        .set('x-api-key', 'invalid-key')
        .send({ url: 'https://example.com' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid API key');
    });

    it('should reject requests without URL', async () => {
      const res = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .set('Content-Type', 'application/json')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('URL is required');
    });

    it('should reject invalid URLs', async () => {
      const res = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .send({ url: 'not-a-valid-url' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Invalid URL');
    });

    it('should reject non-http/https URLs', async () => {
      const res = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .send({ url: 'ftp://example.com' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Invalid URL');
    });
  });

  describe('GET /:code', () => {
    it('should redirect to original URL', async () => {
      // First create a short URL
      const createRes = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .send({ url: 'https://example.com/original' });

      const code = createRes.body.code;

      // Then try to access it
      const res = await request(app).get(`/${code}`);

      expect(res.status).toBe(301);
      expect(res.headers.location).toBe('https://example.com/original');
    });

    it('should return 404 for non-existent code', async () => {
      const res = await request(app).get('/nonexistent');

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Short URL not found');
    });

    it('should not require API key for redirects', async () => {
      // Create a short URL
      const createRes = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .send({ url: 'https://example.com' });

      const code = createRes.body.code;

      // Access without API key should work
      const res = await request(app).get(`/${code}`);
      expect(res.status).toBe(301);
    });
  });

  describe('Rate Limiting', () => {
    it('should allow requests within rate limit', async () => {
      const res = await request(app)
        .post('/shorten')
        .set('x-api-key', validApiKey)
        .send({ url: 'https://example.com' });

      expect(res.status).toBe(201);
    });
  });
});
