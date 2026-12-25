import { GraphQLLogEntry } from './graphql';

export interface ProcessedGraphQLOperation {
  readonly id: string;
  readonly operationName: string;
  readonly variables: unknown;
}

export interface ProcessedGraphQLEvent {
  readonly url: string;
  readonly method: string;
  readonly requestBody: string | null;
  readonly responseBody: string | null;
  readonly capturedAt: string;
  readonly operationId?: string;
  readonly operationName?: string;
  readonly variables?: unknown;
  readonly decodedResponse?: unknown;
  readonly operation?: ProcessedGraphQLOperation;
}

export function createProcessedGraphQLEvent(
  entry: GraphQLLogEntry,
  operation: ProcessedGraphQLOperation | null,
  decodedResponse?: unknown,
): ProcessedGraphQLEvent {
  return {
    url: entry.url,
    method: entry.method,
    requestBody: entry.requestBody,
    responseBody: entry.responseBody,
    capturedAt: entry.capturedAt,
    ...(operation ? {
      operationId: operation.id,
      operationName: operation.operationName,
      variables: operation.variables,
      operation,
    } : {}),
    ...(decodedResponse !== undefined ? { decodedResponse } : {}),
  };
}
