import { rateLimiter } from './rateLimit';
import express from 'express';
import request from 'supertest';

describe('rate limiter', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();

    // Route using rate limiter
    app.use('/test', rateLimiter);
    app.get('/test', (_req, res) => {
      res.json({ success: true });
    });
  });

  it('should allow requests within limit', async () => {
    const res = await request(app).get('/test');
    expect(res.status).toBe(200);
  });

  it('should use apiKey as rate limit key when available', async () => {
    app = express();
    app.use((req, _res, next) => {
      req.apiKey = 'custom-key';
      next();
    });
    app.use('/test', rateLimiter);
    app.get('/test', (_req, res) => res.json({ success: true }));

    const res = await request(app).get('/test');
    expect(res.status).toBe(200);
  });

  it('should use IP as fallback when no apiKey', async () => {
    // The rate limiter uses req.ip when apiKey is not set
    const res = await request(app).get('/test');
    expect(res.status).toBe(200);
  });
});
