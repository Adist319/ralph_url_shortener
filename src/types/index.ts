export interface UrlRecord {
  id: number;
  code: string;
  original_url: string;
  api_key: string;
  created_at: string;
}

export interface ApiKeyRecord {
  id: number;
  key: string;
  name: string;
  created_at: string;
}

export interface ShortenRequest {
  url: string;
}

export interface ShortenResponse {
  code: string;
  short_url: string;
}

export interface ErrorResponse {
  error: string;
}
