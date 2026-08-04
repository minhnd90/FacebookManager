import { decodeFacebookGraphQLResponse } from '../graphql/decoder';
import type { GraphQLLogEntry } from '../shared/graphql';

export const GRAPHQL_RESPONSE_STORAGE_KEY = 'graphqlResponses';
export const MAX_STORED_RESPONSES = 100;

export interface StoredGraphQLResponse {
  readonly url: string;
  readonly method: string;
  readonly responseBody: string;
  readonly capturedAt: string;
}

let responseWriteQueue: Promise<void> = Promise.resolve();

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

async function readResponses(): Promise<StoredGraphQLResponse[]> {
  const result = await chrome.storage.local.get(GRAPHQL_RESPONSE_STORAGE_KEY);
  const value = result[GRAPHQL_RESPONSE_STORAGE_KEY];
  return Array.isArray(value) ? value.filter(isStoredGraphQLResponse) : [];
}

async function persistResponse(entry: GraphQLLogEntry): Promise<void> {
  const responseBody = await decodeFacebookGraphQLResponse(entry.responseBody);
  if (responseBody === null) {
    return;
  }

  const responses = await readResponses();
  const nextResponse: StoredGraphQLResponse = {
    url: entry.url,
    method: entry.method,
    responseBody,
    capturedAt: entry.capturedAt,
  };
  await chrome.storage.local.set({
    [GRAPHQL_RESPONSE_STORAGE_KEY]: [...responses, nextResponse].slice(-MAX_STORED_RESPONSES),
  });
}

export function saveGraphQLResponse(entry: GraphQLLogEntry): Promise<void> {
  const pendingWrite = responseWriteQueue.then(() => persistResponse(entry));
  responseWriteQueue = pendingWrite.catch(() => undefined);
  return pendingWrite;
}
