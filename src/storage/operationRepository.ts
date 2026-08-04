import {
  createGraphQLOperation,
  mergeGraphQLOperation,
  type GraphQLOperation,
} from '../graphql/operationRegistry';
import type { GraphQLLogEntry } from '../shared/graphql';

export const GRAPHQL_OPERATION_STORAGE_KEY = 'graphqlOperations';

const isDevelopment = import.meta.env.DEV;
let operationWriteQueue: Promise<void> = Promise.resolve();

function developmentLog(message: string, details?: Record<string, unknown>): void {
  if (isDevelopment) {
    console.debug(`[Facebook Manager] ${message}`, details ?? '');
  }
}

function isGraphQLOperation(value: unknown): value is GraphQLOperation {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string'
    && typeof candidate.operationName === 'string'
    && (typeof candidate.docId === 'string' || candidate.docId === undefined)
    && typeof candidate.firstSeen === 'number'
    && typeof candidate.count === 'number'
    && 'variables' in candidate;
}

async function readOperations(): Promise<GraphQLOperation[]> {
  const result = await chrome.storage.local.get(GRAPHQL_OPERATION_STORAGE_KEY);
  const value = result[GRAPHQL_OPERATION_STORAGE_KEY];
  return Array.isArray(value) ? value.filter(isGraphQLOperation) : [];
}

async function persistOperation(entry: GraphQLLogEntry): Promise<void> {
  developmentLog('Analyzing intercepted GraphQL request.', { url: entry.url, method: entry.method });
  const operation = createGraphQLOperation(entry);
  if (!operation) {
    developmentLog('No operation metadata was found in the GraphQL request.');
    return;
  }

  const operations = await readOperations();
  const existing = operations.find(({ id }) => id === operation.id);
  const updated = mergeGraphQLOperation(existing, operation);
  const next = existing
    ? operations.map((item) => item.id === updated.id ? updated : item)
    : [...operations, updated];
  await chrome.storage.local.set({ [GRAPHQL_OPERATION_STORAGE_KEY]: next });
  developmentLog(existing ? 'Updated GraphQL operation.' : 'Registered GraphQL operation.', {
    id: updated.id, operationName: updated.operationName, docId: updated.docId, count: updated.count,
  });
}

export function registerGraphQLOperation(entry: GraphQLLogEntry): Promise<void> {
  const pendingWrite = operationWriteQueue.then(() => persistOperation(entry));
  operationWriteQueue = pendingWrite.catch(() => undefined);
  return pendingWrite;
}
