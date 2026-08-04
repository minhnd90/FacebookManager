export const GRAPHQL_LOG_MESSAGE = 'facebook-manager/graphql-log';
export const GRAPHQL_EVENT = 'facebook-manager:graphql-log';
export const GRAPHQL_LOG_STORAGE_KEY = 'graphqlLogs';
export const MAX_LOG_ENTRIES = 50;
export const MAX_BODY_CHARACTERS = 64_000;

export interface GraphQLLogEntry {
  readonly url: string;
  readonly method: string;
  readonly requestBody: string | null;
  readonly responseBody: string | null;
  readonly capturedAt: string;
}

export interface GraphQLLogMessage {
  readonly type: typeof GRAPHQL_LOG_MESSAGE;
  readonly payload: GraphQLLogEntry;
}

export function isGraphQLUrl(value: string): boolean {
  try {
    return new URL(value, window.location.href).pathname === '/api/graphql/';
  } catch {
    return false;
  }
}

export function limitBody(value: string): string {
  return value.length <= MAX_BODY_CHARACTERS
    ? value
    : `${value.slice(0, MAX_BODY_CHARACTERS)}\n[truncated]`;
}

export function isGraphQLLogEntry(value: unknown): value is GraphQLLogEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.url === 'string'
    && typeof candidate.method === 'string'
    && (typeof candidate.requestBody === 'string' || candidate.requestBody === null)
    && (typeof candidate.responseBody === 'string' || candidate.responseBody === null)
    && typeof candidate.capturedAt === 'string';
}

export function isGraphQLLogMessage(value: unknown): value is GraphQLLogMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return candidate.type === GRAPHQL_LOG_MESSAGE && isGraphQLLogEntry(candidate.payload);
}
