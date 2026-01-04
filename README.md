# URL Shortener REST API

A simple URL shortener REST API built with TypeScript and Express.

## Features

- Shorten URLs with collision-safe short codes
- Redirect short codes to original URLs
- API key authentication
- Rate limiting per API key (100 requests/minute)
- SQLite persistence

## Setup

```bash
# Install dependencies
npm install

# Build
npm run build

# Start server
npm start

# Or run in development mode
npm run dev
```

The server runs on port 3000 by default (set `PORT` env var to change).

A test API key is seeded on startup: `test-api-key-123`

## API Endpoints

### Health Check

```bash
curl http://localhost:3000/health
```

Response:
```json
{"status":"ok"}
```

### Shorten a URL

```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-api-key-123" \
  -d '{"url": "https://example.com/very/long/path"}'
```

Response:
```json
{
  "code": "abc1234",
  "short_url": "http://localhost:3000/abc1234"
}
```

### Redirect to Original URL

```bash
curl -L http://localhost:3000/abc1234
```

This redirects (301) to the original URL.

## Error Responses

### Missing API Key
```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

Response (401):
```json
{"error":"Missing or invalid x-api-key header"}
```

### Invalid URL
```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-api-key-123" \
  -d '{"url": "not-a-valid-url"}'
```

Response (400):
```json
{"error":"Invalid URL format. Must be a valid HTTP or HTTPS URL"}
```

### Short Code Not Found
```bash
curl http://localhost:3000/nonexistent
```

Response (404):
```json
{"error":"Short URL not found"}
```

### Rate Limit Exceeded
Response (429):
```json
{"error":"Too many requests, please try again later"}
```

## Testing

```bash
# Run tests with coverage
npm test

# Run tests in watch mode
npm run test:watch
```

## Linting

```bash
npm run lint
npm run lint:fix
```

## Project Structure

```
src/
├── index.ts           # Entry point
├── app.ts             # Express app setup
├── db/
│   └── database.ts    # SQLite connection and schema
├── middleware/
│   ├── auth.ts        # API key authentication
│   └── rateLimit.ts   # Rate limiting
├── routes/
│   └── shorten.ts     # /shorten endpoint
├── services/
│   └── shortener.ts   # URL shortening logic
└── types/
    └── index.ts       # TypeScript types
```
