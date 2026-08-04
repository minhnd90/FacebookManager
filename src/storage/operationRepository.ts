import {
  createGraphQLOperation,
  mergeGraphQLOperation,
  type GraphQLOperation,
} from '../graphql/operationRegistry';
import type { GraphQLLogEntry } from '../shared/graphql';
import { enqueueStorageMapUpdate } from './objectMapRepository';

export const GRAPHQL_OPERATION_STORAGE_KEY = 'graphqlOperations';

const isDevelopment = import.meta.env.DEV;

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

export async function registerGraphQLOperation(entry: GraphQLLogEntry): Promise<void> {
  developmentLog('Analyzing intercepted GraphQL request.', { url: entry.url, method: entry.method });
  const operation = createGraphQLOperation(entry);
  if (!operation) {
    developmentLog('No operation metadata was found in the GraphQL request.');
    return;
  }

  await enqueueStorageMapUpdate(GRAPHQL_OPERATION_STORAGE_KEY, isGraphQLOperation, (operations) => {
    const existing = operations[operation.id];
    const updated = mergeGraphQLOperation(existing, operation);
    const next = { ...operations, [updated.id]: updated };
    developmentLog(existing ? 'Updated GraphQL operation.' : 'Registered GraphQL operation.', {
      id: updated.id, operationName: updated.operationName, docId: updated.docId, count: updated.count,
    });
    return next;
  });
}
