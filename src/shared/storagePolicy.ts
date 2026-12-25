export const FACEBOOK_HOSTNAMES = ['facebook.com', 'www.facebook.com', 'web.facebook.com'];
export const GRAPHQL_ENDPOINT_PATHS = ['/api/graphql/', '/api/graphql'];

export const MAX_BODY_CHARACTERS = 64_000;
export const MAX_GRAPHQL_LOG_BYTES = 256 * 1024;
export const MAX_LOG_ENTRIES = 25;
export const MAX_STORED_RESPONSES = 20;
export const MAX_OBSERVED_RESPONSE_BYTES = 512 * 1024;
export const MAX_RESPONSE_BYTES = 1 * 1024 * 1024;
export const MAX_STORED_RESPONSE_BYTES = 10 * 1024 * 1024;
export const MAX_RESPONSE_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_LOG_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_TAB_RATE = 100;
export const RATE_WINDOW_MS = 10_000;
export const MAX_QUEUE_DEPTH = 100;
export const MAX_PROFILE_TRAVERSAL_NODES = 10_000;
export const MAX_PROFILE_TRAVERSAL_DEPTH = 12;
export const MAX_PROFILES_PER_RESPONSE = 500;

export const GRAPHQL_ALLOWED_METHODS = ['GET', 'POST'] as const;
export type GraphQLMethod = (typeof GRAPHQL_ALLOWED_METHODS)[number];

export function isFacebookPageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:'
      && FACEBOOK_HOSTNAMES.includes(url.hostname);
  } catch {
    return false;
  }
}

export function isAllowedAvatarUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') {
      return false;
    }
    return FACEBOOK_HOSTNAMES.includes(url.hostname)
      || url.hostname.endsWith('.fbcdn.net')
      || url.hostname.endsWith('.fbsbx.com');
  } catch {
    return false;
  }
}

export function isGraphQLUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:'
      && FACEBOOK_HOSTNAMES.includes(url.hostname)
      && GRAPHQL_ENDPOINT_PATHS.includes(url.pathname);
  } catch {
    return false;
  }
}

export function isGraphQLMethod(value: string): value is GraphQLMethod {
  return GRAPHQL_ALLOWED_METHODS.includes(value.toUpperCase() as GraphQLMethod);
}

export function isCaptureTimestamp(value: string): boolean {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function bodyByteSize(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

export function limitBody(value: string): string {
  return value.length <= MAX_BODY_CHARACTERS
    ? value
    : `${value.slice(0, MAX_BODY_CHARACTERS)}\n[truncated]`;
}

export function redactSensitiveField(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveField);
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  const current = value as Record<string, unknown>;
  const redacted: Record<string, unknown> = {};
  for (const [key, fieldValue] of Object.entries(current)) {
    const normalizedKey = key.toLowerCase();
    if (normalizedKey === 'access_token' || normalizedKey === 'fb_dtsg' || normalizedKey === '__user' || normalizedKey === 'password' || normalizedKey === 'client_secret') {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = redactSensitiveField(fieldValue);
    }
  }
  return redacted;
}

export function redactGraphQLBody(body: string | null): string | null {
  if (body === null) {
    return null;
  }

  try {
    const parsed = JSON.parse(body);
    if (typeof parsed === 'object' && parsed !== null) {
      return JSON.stringify(redactSensitiveField(parsed));
    }
  } catch {
    // ignore invalid JSON and fall through to query-string sanitizer below
  }

  try {
    const searchParams = new URLSearchParams(body);
    for (const key of ['access_token', 'fb_dtsg', '__user', 'password', 'client_secret']) {
      if (searchParams.has(key)) {
        searchParams.set(key, '[REDACTED]');
      }
    }
    return searchParams.toString();
  } catch {
    return body;
  }
}
