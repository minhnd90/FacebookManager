import {
  GRAPHQL_LOG_STORAGE_KEY,
  MAX_LOG_ENTRIES,
  isGraphQLLogEntry,
  limitBody,
  type GraphQLLogEntry,
} from '../shared/graphql';

async function readLogs(): Promise<GraphQLLogEntry[]> {
  const result = await chrome.storage.local.get(GRAPHQL_LOG_STORAGE_KEY);
  const value = result[GRAPHQL_LOG_STORAGE_KEY];
  return Array.isArray(value) ? value.filter(isGraphQLLogEntry) : [];
}

export async function saveGraphQLLog(entry: GraphQLLogEntry): Promise<void> {
  const logs = await readLogs();
  const boundedEntry: GraphQLLogEntry = {
    ...entry,
    responseBody: entry.responseBody === null ? null : limitBody(entry.responseBody),
  };
  await chrome.storage.local.set({ [GRAPHQL_LOG_STORAGE_KEY]: [...logs, boundedEntry].slice(-MAX_LOG_ENTRIES) });
}
