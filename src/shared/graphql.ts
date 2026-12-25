import {
  bodyByteSize,
  isCaptureTimestamp,
  isGraphQLMethod,
  isGraphQLUrl,
  MAX_GRAPHQL_LOG_BYTES,
  MAX_RESPONSE_BYTES,
} from './storagePolicy';

export const GRAPHQL_LOG_MESSAGE = 'facebook-manager/graphql-log';
export const GRAPHQL_EVENT = 'facebook-manager:graphql-log';
export const GRAPHQL_LOG_STORAGE_KEY = 'graphqlLogs';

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

function isBoundedGraphQLBody(value: unknown): value is string | null {
  return value === null
    || (typeof value === 'string' && bodyByteSize(value) <= MAX_GRAPHQL_LOG_BYTES);
}

function isBoundedResponseBody(value: unknown): value is string | null {
  return value === null
    || (typeof value === 'string' && bodyByteSize(value) <= MAX_RESPONSE_BYTES);
}

export function isGraphQLLogEntry(value: unknown): value is GraphQLLogEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.url === 'string'
    && isGraphQLUrl(candidate.url)
    && typeof candidate.method === 'string'
    && isGraphQLMethod(candidate.method)
    && isBoundedGraphQLBody(candidate.requestBody)
    && isBoundedResponseBody(candidate.responseBody)
    && typeof candidate.capturedAt === 'string'
    && isCaptureTimestamp(candidate.capturedAt);
}

export function isGraphQLLogMessage(value: unknown): value is GraphQLLogMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return candidate.type === GRAPHQL_LOG_MESSAGE && isGraphQLLogEntry(candidate.payload);
}
