import { createApp } from './app';
import { getDatabase } from './db/database';
import fs from 'fs';
import path from 'path';

const PORT = process.env.PORT || 3000;

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = getDatabase();

// Seed a default API key for testing
const seedApiKey = db.prepare(
  'INSERT OR IGNORE INTO api_keys (key, name) VALUES (?, ?)'
);
seedApiKey.run('test-api-key-123', 'Test Key');

const app = createApp(db);

app.listen(PORT, () => {
  console.log(`URL Shortener API running on port ${PORT}`);
  console.log(`Test API key: test-api-key-123`);
});
