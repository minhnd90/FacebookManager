import { tryDecodeFacebookGraphQLResponse } from '../graphql/decoder';
import type { GraphQLLogEntry } from '../shared/graphql';
import { enqueueStorageMapUpdate } from './objectMapRepository';
import {
  MAX_RESPONSE_AGE_MS,
  MAX_STORED_RESPONSES,
} from '../shared/storagePolicy';

export const GRAPHQL_RESPONSE_STORAGE_KEY = 'graphqlResponses';
export const GRAPHQL_RESPONSE_META_STORAGE_KEY = 'graphqlResponseMetadata';

export interface StoredGraphQLResponse {
  readonly url: string;
  readonly method: string;
  readonly responseBody: string;
  readonly capturedAt: string;
}

interface StoredGraphQLResponseMetadata {
  readonly capturedAt: string;
}

function responseKey(entry: GraphQLLogEntry): string {
  return `${entry.capturedAt}:${entry.method}:${Math.random().toString(36).slice(2, 10)}`;
}

function isStoredGraphQLResponse(value: unknown): value is StoredGraphQLResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.url === 'string'
    && typeof candidate.method === 'string'
    && typeof candidate.responseBody === 'string'
    && typeof candidate.capturedAt === 'string';
}

function isStoredGraphQLResponseMetadata(value: unknown): value is StoredGraphQLResponseMetadata {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.capturedAt === 'string';
}

export async function saveGraphQLResponse(entry: GraphQLLogEntry): Promise<void> {
  const decoded = tryDecodeFacebookGraphQLResponse(entry.responseBody);
  if (decoded === null) {
    return;
  }

  const responseBody = typeof decoded === 'string' ? decoded : JSON.stringify(decoded);
  const key = responseKey(entry);
  const newResponse: StoredGraphQLResponse = {
    url: entry.url,
    method: entry.method,
    responseBody,
    capturedAt: entry.capturedAt,
  };

  const responseMetadata: StoredGraphQLResponseMetadata = { capturedAt: entry.capturedAt };

  await Promise.all([
    enqueueStorageMapUpdate(GRAPHQL_RESPONSE_STORAGE_KEY, isStoredGraphQLResponse, (current) => {
      const next = { ...current, [key]: newResponse };
      const cutoff = Date.now() - MAX_RESPONSE_AGE_MS;
      const entries = Object.entries(next)
        .map(([entryKey, value]) => ({ entryKey, value }))
        .filter(({ value }) => Date.parse(value.capturedAt) >= cutoff)
        .sort((a, b) => a.value.capturedAt.localeCompare(b.value.capturedAt))
        .slice(-MAX_STORED_RESPONSES);
      return Object.fromEntries(entries.map(({ entryKey, value }) => [entryKey, value]));
    }),
    enqueueStorageMapUpdate(GRAPHQL_RESPONSE_META_STORAGE_KEY, isStoredGraphQLResponseMetadata, (current) => {
      const next = { ...current, [key]: responseMetadata };
      const cutoff = Date.now() - MAX_RESPONSE_AGE_MS;
      const entries = Object.entries(next)
        .map(([entryKey, value]) => ({ entryKey, value }))
        .filter(({ value }) => Date.parse(value.capturedAt) >= cutoff)
        .sort((a, b) => a.value.capturedAt.localeCompare(b.value.capturedAt))
        .slice(-MAX_STORED_RESPONSES);
      return Object.fromEntries(entries.map(({ entryKey, value }) => [entryKey, value]));
    }),
  ]);
}
