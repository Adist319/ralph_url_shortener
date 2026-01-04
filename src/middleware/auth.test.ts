import { createAuthMiddleware } from './auth';
import { createTestDatabase } from '../db/database';
import Database from 'better-sqlite3';
import { Request, Response } from 'express';

describe('auth middleware', () => {
  let db: Database.Database;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    db = createTestDatabase();

    // Seed a valid API key
    db.prepare('INSERT INTO api_keys (key, name) VALUES (?, ?)').run('valid-key', 'Test');

    mockReq = {
      headers: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    db.close();
  });

  it('should reject requests without x-api-key header', () => {
    const middleware = createAuthMiddleware(db);

    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing or invalid x-api-key header' });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should reject requests with invalid API key', () => {
    mockReq.headers = { 'x-api-key': 'invalid-key' };
    const middleware = createAuthMiddleware(db);

    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid API key' });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should accept requests with valid API key', () => {
    mockReq.headers = { 'x-api-key': 'valid-key' };
    const middleware = createAuthMiddleware(db);

    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.apiKey).toBe('valid-key');
  });

  it('should reject non-string API keys', () => {
    mockReq.headers = { 'x-api-key': ['array', 'of', 'values'] };
    const middleware = createAuthMiddleware(db);

    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockNext).not.toHaveBeenCalled();
  });
});
