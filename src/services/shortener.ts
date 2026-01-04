import { customAlphabet } from 'nanoid';
import type Database from 'better-sqlite3';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const CODE_LENGTH = 7;
const MAX_RETRIES = 10;

const generateId = customAlphabet(ALPHABET, CODE_LENGTH);

export function generateShortCode(db: Database.Database): string {
  const checkStmt = db.prepare('SELECT 1 FROM urls WHERE code = ?');

  for (let i = 0; i < MAX_RETRIES; i++) {
    const code = generateId();
    const exists = checkStmt.get(code);

    if (!exists) {
      return code;
    }
  }

  throw new Error('Failed to generate unique short code after maximum retries');
}

export function createShortUrl(
  db: Database.Database,
  originalUrl: string,
  apiKey: string
): string {
  const code = generateShortCode(db);

  const insertStmt = db.prepare(
    'INSERT INTO urls (code, original_url, api_key) VALUES (?, ?, ?)'
  );

  insertStmt.run(code, originalUrl, apiKey);

  return code;
}

export function getOriginalUrl(db: Database.Database, code: string): string | null {
  const stmt = db.prepare('SELECT original_url FROM urls WHERE code = ?');
  const result = stmt.get(code) as { original_url: string } | undefined;

  return result?.original_url || null;
}

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
