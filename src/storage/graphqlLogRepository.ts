import {
  bodyByteSize,
  limitBody,
  MAX_GRAPHQL_LOG_BYTES,
  MAX_LOG_ENTRIES,
  MAX_LOG_AGE_MS,
  redactGraphQLBody,
} from '../shared/storagePolicy';
import {
  GRAPHQL_LOG_STORAGE_KEY,
  isGraphQLLogEntry,
  type GraphQLLogEntry,
} from '../shared/graphql';
import { enqueueStorageMapUpdate } from './objectMapRepository';

function logKey(entry: GraphQLLogEntry): string {
  return `${entry.capturedAt}:${entry.method}:${Math.random().toString(36).slice(2, 10)}`;
}

function boundedRequestBody(requestBody: string | null): string | null {
  if (requestBody === null) {
    return null;
  }

  const redacted = redactGraphQLBody(requestBody);
  const bounded = limitBody(redacted ?? requestBody);
  return bodyByteSize(bounded) <= MAX_GRAPHQL_LOG_BYTES ? bounded : null;
}

function boundedResponseBody(responseBody: string | null): string | null {
  if (responseBody === null) {
    return null;
  }

  const bounded = limitBody(responseBody);
  return bodyByteSize(bounded) <= MAX_GRAPHQL_LOG_BYTES ? bounded : null;
}

export async function saveGraphQLLog(entry: GraphQLLogEntry): Promise<void> {
  const boundedEntry: GraphQLLogEntry = {
    ...entry,
    requestBody: boundedRequestBody(entry.requestBody),
    responseBody: boundedResponseBody(entry.responseBody),
  };

  await enqueueStorageMapUpdate(GRAPHQL_LOG_STORAGE_KEY, isGraphQLLogEntry, (current) => {
    const next = { ...current, [logKey(boundedEntry)]: boundedEntry };
    const cutoff = Date.now() - MAX_LOG_AGE_MS;
    const entries = Object.entries(next)
      .map(([key, value]) => ({ key, value }))
      .filter(({ value }) => Date.parse(value.capturedAt) >= cutoff)
      .sort((a, b) => a.value.capturedAt.localeCompare(b.value.capturedAt))
      .slice(-MAX_LOG_ENTRIES);
    return Object.fromEntries(entries.map(({ key, value }) => [key, value]));
  });
}
