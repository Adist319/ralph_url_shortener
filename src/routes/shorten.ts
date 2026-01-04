import { Router, Request, Response } from 'express';
import type Database from 'better-sqlite3';
import { createShortUrl, isValidUrl } from '../services/shortener';
import { ShortenRequest, ShortenResponse, ErrorResponse } from '../types';

export function createShortenRouter(db: Database.Database): Router {
  const router = Router();

  router.post('/shorten', (req: Request<unknown, ShortenResponse | ErrorResponse, ShortenRequest>, res: Response) => {
    const { url } = req.body;

    if (!url) {
      res.status(400).json({ error: 'URL is required' });
      return;
    }

    if (!isValidUrl(url)) {
      res.status(400).json({ error: 'Invalid URL format. Must be a valid HTTP or HTTPS URL' });
      return;
    }

    try {
      const code = createShortUrl(db, url, req.apiKey!);
      const baseUrl = `${req.protocol}://${req.get('host')}`;

      res.status(201).json({
        code,
        short_url: `${baseUrl}/${code}`,
      });
    } catch {
      res.status(500).json({ error: 'Failed to create short URL' });
    }
  });

  return router;
}
