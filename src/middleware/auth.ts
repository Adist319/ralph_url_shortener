import { Request, Response, NextFunction } from 'express';
import type Database from 'better-sqlite3';

export function createAuthMiddleware(db: Database.Database) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey || typeof apiKey !== 'string') {
      res.status(401).json({ error: 'Missing or invalid x-api-key header' });
      return;
    }

    const stmt = db.prepare('SELECT 1 FROM api_keys WHERE key = ?');
    const exists = stmt.get(apiKey);

    if (!exists) {
      res.status(401).json({ error: 'Invalid API key' });
      return;
    }

    req.apiKey = apiKey;
    next();
  };
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      apiKey?: string;
    }
  }
}
