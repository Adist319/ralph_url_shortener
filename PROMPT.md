# URL Shortener REST API

Build a URL shortener REST API.

## Requirements

- `POST /shorten` → returns short code
- `GET /:code` → redirects to original URL
- API key authentication via `x-api-key` header
- Rate limit requests per API key
- Persist data using SQLite
- Generate collision-safe short codes
- Handle invalid URLs and missing codes
- No frontend

## Engineering Rules

- TypeScript only
- Express server
- Clear folder structure
- Add unit + integration tests
- Run tests after each change
- Do not invent features beyond scope

## Success Criteria

- All tests passing
- >=80% test coverage
- Lint clean
- README includes setup + curl examples
