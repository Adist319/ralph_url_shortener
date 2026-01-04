import express, { Express, Request, Response, NextFunction } from 'express';
import type Database from 'better-sqlite3';
import { createAuthMiddleware } from './middleware/auth';
import { rateLimiter } from './middleware/rateLimit';
import { createShortenRouter } from './routes/shorten';
import { getOriginalUrl } from './services/shortener';

export function createApp(db: Database.Database): Express {
  const app = express();

  app.use(express.json());

  // Health check (no auth required)
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Redirect endpoint (no auth required)
  app.get('/:code', (req: Request, res: Response, next: NextFunction) => {
    const { code } = req.params;

    // Skip if it looks like an API endpoint
    if (code === 'shorten' || code === 'health') {
      next();
      return;
    }

    const originalUrl = getOriginalUrl(db, code);

    if (!originalUrl) {
      res.status(404).json({ error: 'Short URL not found' });
      return;
    }

    res.redirect(301, originalUrl);
  });

  // API routes with auth and rate limiting
  const authMiddleware = createAuthMiddleware(db);
  app.use('/shorten', authMiddleware, rateLimiter);

  const shortenRouter = createShortenRouter(db);
  app.use(shortenRouter);

  // Error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
